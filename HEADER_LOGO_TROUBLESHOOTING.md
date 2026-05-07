# Header Logo Upload - Troubleshooting Guide

## ✅ Fixed Issues

The following issues have been resolved:

1. **Static file serving**: Added proper static file serving for system assets
2. **Database structure**: Verified table exists with correct structure
3. **Error handling**: Improved error messages and logging
4. **HTTP client**: Added HttpClientModule to system settings component

## 🚀 How to Test the Feature

### 1. Start Backend Server
```bash
cd backend-api
npm start
```
**Verify**: Backend should show "Backend API Server is running!" at http://localhost:3000

### 2. Start Frontend
```bash
npm start
```
**Verify**: Frontend should load at http://localhost:4200

### 3. Test Upload
1. Login as admin
2. Go to **System Settings**
3. Find **Header Logo** section
4. Click "Choose Logo" and select an image (PNG/JPG/SVG, max 2MB)
5. Click "Upload"
6. Check browser console for detailed error messages

## 🔍 Debugging Steps

### Check Backend Logs
When you upload, check the backend terminal for:
- File upload logs
- Database update logs
- Any error messages

### Check Browser Console
Open browser DevTools (F12) and look for:
- Network requests to `/api/v1/system-settings/header-logo`
- Response status codes
- Detailed error messages

### Test API Directly
Test the backend API directly:
```bash
# Test if system settings endpoint works
curl http://localhost:3000/api/v1/system-settings

# Should return JSON with current settings
```

## 🛠️ Common Issues & Solutions

### Issue: "Failed to upload logo"
**Solution**: Check browser console for specific error message

### Issue: Backend not responding
**Solution**: 
1. Ensure backend is running on port 3000
2. Check if database connection is working
3. Verify system_settings table exists

### Issue: File too large
**Solution**: Ensure image is under 2MB

### Issue: Invalid file type
**Solution**: Use PNG, JPG, or SVG files only

## 📋 Quick Test Commands

```bash
# Check if backend is running
curl http://localhost:3000

# Check system settings API
curl http://localhost:3000/api/v1/system-settings

# Check database table
cd backend-api
node check-db.js
```

## 🎯 Expected Behavior

1. **File Selection**: Shows selected filename
2. **Upload**: Shows "Uploading..." button state
3. **Success**: Shows "Logo uploaded successfully!" alert
4. **Header Update**: Logo changes immediately in dashboard header
5. **Database**: New logo path saved in system_settings table

The feature should now work correctly! If you still get errors, check the browser console for specific error messages.