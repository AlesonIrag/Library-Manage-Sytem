import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { ThemeService } from '../../services/theme.service';
import { SystemSettingsService } from '../../services/system-settings.service';
import { AnimatedToggleComponent } from '../../shared/components/animated-toggle.component';

@Component({
  selector: 'app-system-settings',
  standalone: true,
  imports: [CommonModule, FormsModule, HttpClientModule, AnimatedToggleComponent],
  templateUrl: './system-settings.component.html',
  styleUrls: ['./system-settings.component.css']
})
export class SystemSettingsComponent implements OnInit {
  // Toggle states
  twoFactorAuthEnabled = true;
  passwordComplexityEnabled = true;
  allowReservations = true;
  emailNotificationsEnabled = true;
  smsNotificationsEnabled = false;
  overdueNotificationsEnabled = true;
  
  // Editable notification settings
  overduePeriodDays = 3;
  reminderDaysBeforeDue = 2;
  
  // Header logo properties
  currentHeaderLogo = 'assets/images/BcLogo.png';
  selectedLogo: File | null = null;
  isUploading = false;
  
  // General settings
  libraryName = 'Benedicto College Library';
  contactEmail = 'library@benedicto.edu.ph';
  libraryAddress = 'Benedicto College Campus, Cebu City, Philippines';
  copyrightYear = '2025';
  isSaving = false;

  constructor(
    private themeService: ThemeService,
    private systemSettingsService: SystemSettingsService
  ) { }

  // Getter for dark mode state from theme service
  get isDarkMode(): boolean {
    return this.themeService.isDarkMode;
  }

  ngOnInit(): void {
    // Subscribe to header logo changes
    this.systemSettingsService.headerLogo$.subscribe(logoUrl => {
      this.currentHeaderLogo = logoUrl;
    });
    
    // Load current settings
    this.loadSettings();
  }
  
  loadSettings(): void {
    this.systemSettingsService.getSettings().subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.libraryName = response.data.library_name || 'Benedicto College Library';
          this.contactEmail = response.data.contact_email || 'library@benedicto.edu.ph';
          this.libraryAddress = response.data.library_address || 'Benedicto College Campus, Cebu City, Philippines';
          this.copyrightYear = response.data.copyright_year || '2025';
        }
      },
      error: (error) => {
        console.error('Error loading settings:', error);
      }
    });
  }
  
  saveSettings(): void {
    this.isSaving = true;
    
    const settings = {
      library_name: this.libraryName,
      contact_email: this.contactEmail,
      library_address: this.libraryAddress,
      copyright_year: this.copyrightYear
    };
    
    this.systemSettingsService.updateSettings(settings).subscribe({
      next: (response) => {
        if (response.success) {
          alert('Settings saved successfully!');
        } else {
          alert('Failed to save settings: ' + (response.error || 'Unknown error'));
        }
        this.isSaving = false;
      },
      error: (error) => {
        console.error('Error saving settings:', error);
        alert('Failed to save settings. Please try again.');
        this.isSaving = false;
      }
    });
  }
  
  resetToDefault(): void {
    if (confirm('Are you sure you want to reset all settings to default values?')) {
      this.libraryName = 'Benedicto College Library';
      this.contactEmail = 'library@benedicto.edu.ph';
      this.libraryAddress = 'Benedicto College Campus, Cebu City, Philippines';
      this.copyrightYear = '2025';
    }
  }

  getTextClasses(): string {
    return this.themeService.getTextClasses();
  }

  getSecondaryTextClasses(): string {
    return this.themeService.getSecondaryTextClasses();
  }

  getCardClasses(): string {
    return this.themeService.getCardClasses();
  }

  // Toggle event handlers
  onTwoFactorAuthToggle(checked: boolean): void {
    this.twoFactorAuthEnabled = checked;
    // TODO: Implement actual toggle logic
  }

  onPasswordComplexityToggle(checked: boolean): void {
    this.passwordComplexityEnabled = checked;
    // TODO: Implement actual toggle logic
  }

  onAllowReservationsToggle(checked: boolean): void {
    this.allowReservations = checked;
    // TODO: Implement actual toggle logic
  }

  onEmailNotificationsToggle(checked: boolean): void {
    this.emailNotificationsEnabled = checked;
    // TODO: Implement actual toggle logic
  }

  onSmsNotificationsToggle(checked: boolean): void {
    this.smsNotificationsEnabled = checked;
    // TODO: Implement actual toggle logic
  }

  onOverdueNotificationsToggle(checked: boolean): void {
    this.overdueNotificationsEnabled = checked;
    // TODO: Implement actual toggle logic
  }
  
  // Notification settings change handlers
  onOverduePeriodChange(event: any): void {
    this.overduePeriodDays = event.target.value;
    // TODO: Implement actual update logic
  }
  
  onReminderDaysChange(event: any): void {
    this.reminderDaysBeforeDue = event.target.value;
    // TODO: Implement actual update logic
  }
  
  onLogoSelected(event: any): void {
    const file = event.target.files[0];
    if (file) {
      // Validate file type
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/svg+xml'];
      if (!allowedTypes.includes(file.type)) {
        alert('Please select a valid image file (JPEG, PNG, or SVG)');
        return;
      }
      
      // Validate file size (2MB)
      if (file.size > 2 * 1024 * 1024) {
        alert('File size must be less than 2MB');
        return;
      }
      
      this.selectedLogo = file;
    }
  }
  
  uploadLogo(): void {
    if (!this.selectedLogo) return;
    
    this.isUploading = true;
    
    this.systemSettingsService.uploadHeaderLogo(this.selectedLogo).subscribe({
      next: (response) => {
        console.log('Upload response:', response);
        if (response.success) {
          // Update the logo URL and refresh current logo display
          this.systemSettingsService.updateHeaderLogo(response.data.logoUrl);
          this.currentHeaderLogo = response.data.logoUrl.startsWith('/api/') ? 
            `http://localhost:3000${response.data.logoUrl}` : response.data.logoUrl;
          this.selectedLogo = null;
          // Reset file input
          const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
          if (fileInput) fileInput.value = '';
          alert('Logo uploaded successfully!');
        } else {
          alert('Upload failed: ' + (response.error || 'Unknown error'));
        }
        this.isUploading = false;
      },
      error: (error) => {
        console.error('Error uploading logo:', error);
        let errorMessage = 'Failed to upload logo. ';
        if (error.error?.error) {
          errorMessage += error.error.error;
        } else if (error.message) {
          errorMessage += error.message;
        } else {
          errorMessage += 'Please try again.';
        }
        alert(errorMessage);
        this.isUploading = false;
      }
    });
  }
  
  onImageError(event: any): void {
    console.warn('Failed to load header logo image, falling back to default');
    event.target.src = 'assets/images/BcLogo.png';
  }
}
