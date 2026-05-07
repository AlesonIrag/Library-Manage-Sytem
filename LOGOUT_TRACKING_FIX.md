# Logout Tracking Fix - Implementation Summary

## Problem Identified
The admin dashboard was showing "Today's Logouts: 0" even after users logged out because the logout statistics query was incorrectly counting separate LOGOUT action records instead of counting login records that have been updated with logout_time.

## Root Cause
The statistics query in `backend-api/routes/login-history.js` was using:
```sql
COUNT(CASE WHEN action_type = 'LOGOUT' THEN 1 END) as logouts
```

But the actual logout implementation updates existing LOGIN records with `logout_time` and `session_duration` instead of creating separate LOGOUT records.

## Solution Implemented

### 1. Fixed Statistics Query
Updated the logout counting logic in `backend-api/routes/login-history.js`:

**Before:**
```sql
COUNT(CASE WHEN action_type = 'LOGOUT' THEN 1 END) as logouts
```

**After:**
```sql
COUNT(CASE WHEN logout_time IS NOT NULL THEN 1 END) as logouts
```

This change was applied to both:
- Today's statistics query
- This week's statistics query

### 2. Enhanced Faculty Logout Service
Updated `src/app/services/faculty-auth.service.ts` to properly call the backend logout endpoint for tracking:

**Before:** Only cleared local storage
**After:** Calls backend logout endpoint AND clears local storage

### 3. Verification Scripts Created
Created two test scripts for verification:
- `backend-api/test-logout-tracking.js` - Tests current statistics
- `backend-api/simulate-login-logout.js` - Simulates login/logout cycle

## How the Logout System Works

### Student Logout Flow:
1. User clicks logout in frontend
2. `StudentAuthService.logout()` calls backend `/auth/logout`
3. Backend verifies JWT token
4. Backend finds latest LOGIN record for user with `logout_time = NULL`
5. Backend updates that record with:
   - `logout_time = NOW()`
   - `session_duration = TIMESTAMPDIFF(MINUTE, login_time, NOW())`
6. Backend blacklists the JWT token
7. Frontend clears local storage and authentication state

### Faculty Logout Flow:
1. User clicks logout in frontend
2. `FacultyAuthService.logout()` calls backend `/facultyauth/logout`
3. Backend verifies JWT token
4. Backend finds latest LOGIN record for faculty with `logout_time = NULL`
5. Backend updates that record with logout time and duration
6. Backend blacklists the JWT token
7. Frontend clears local storage and authentication state

### Statistics Calculation:
- **Logins:** Count records where `action_type = 'LOGIN'`
- **Logouts:** Count records where `logout_time IS NOT NULL`
- **Active Sessions:** Count LOGIN records where `logout_time IS NULL`

## Database Schema
The `login_history` table structure:
```sql
CREATE TABLE login_history (
    id INT AUTO_INCREMENT PRIMARY KEY,
    student_id VARCHAR(10) NOT NULL,
    student_name VARCHAR(255) NOT NULL,
    action_type ENUM('LOGIN', 'LOGOUT') NOT NULL,
    login_time TIMESTAMP NULL,
    logout_time TIMESTAMP NULL,
    session_duration INT NULL COMMENT 'Duration in minutes',
    ip_address VARCHAR(45) NULL,
    user_agent TEXT NULL,
    user_type ENUM('student', 'faculty') DEFAULT 'student',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

## Testing Instructions

### 1. Verify Database Migration
Ensure the `user_type` column exists:
```bash
cd backend-api
node -e "
const db = require('./config/database');
db.execute('DESCRIBE login_history').then(([rows]) => {
  console.log('Table structure:', rows);
  process.exit(0);
});
"
```

### 2. Test Current Statistics
```bash
cd backend-api
node test-logout-tracking.js
```

### 3. Simulate Login/Logout Cycle
```bash
cd backend-api
node simulate-login-logout.js
```

### 4. Manual Testing
1. Start the application:
   ```bash
   npm run dev:full
   ```

2. Login as a student:
   - Go to `http://localhost:4200/login`
   - Login with valid credentials

3. Check admin dashboard:
   - Go to `http://localhost:4200/admin-login`
   - Login as admin
   - Navigate to Login History
   - Note the "Today's Logins" count

4. Logout as student:
   - Go back to student dashboard
   - Click logout button

5. Refresh admin dashboard:
   - The "Today's Logouts" should now show the correct count

## Expected Results

After implementing this fix:
- ✅ "Today's Logouts" will show correct count
- ✅ "This Week's Logouts" will show correct count  
- ✅ Login history table will show logout times and session durations
- ✅ Both student and faculty logouts will be tracked properly

## Files Modified

1. `backend-api/routes/login-history.js` - Fixed statistics queries
2. `src/app/services/faculty-auth.service.ts` - Enhanced logout method
3. `backend-api/test-logout-tracking.js` - Created (testing script)
4. `backend-api/simulate-login-logout.js` - Created (simulation script)

## Notes

- The fix is backward compatible with existing data
- No database schema changes were required (user_type column already exists)
- The solution maintains the existing login/logout flow
- JWT token blacklisting continues to work as before
- Session duration calculation remains accurate

## Troubleshooting

If logout counts are still showing 0:

1. **Check if user_type column exists:**
   ```sql
   SHOW COLUMNS FROM login_history LIKE 'user_type';
   ```

2. **Run the migration if needed:**
   ```bash
   cd backend-api
   mysql -u your_user -p your_database < migrations/add-user-type-to-login-history.sql
   ```

3. **Verify recent login records:**
   ```sql
   SELECT * FROM login_history 
   WHERE DATE(created_at) = CURDATE() 
   ORDER BY created_at DESC 
   LIMIT 10;
   ```

4. **Check for logout_time updates:**
   ```sql
   SELECT COUNT(*) as logouts_today 
   FROM login_history 
   WHERE DATE(created_at) = CURDATE() 
   AND logout_time IS NOT NULL;
   ```