import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { environment } from '../../environments/environment';

export interface SystemSettings {
  header_logo?: string;
  library_name?: string;
  contact_email?: string;
  library_address?: string;
  copyright_year?: string;
}

@Injectable({
  providedIn: 'root'
})
export class SystemSettingsService {
  private apiUrl = `${environment.apiUrl}/system-settings`;
  private headerLogoSubject = new BehaviorSubject<string>('assets/images/BcLogo.png');
  private copyrightYearSubject = new BehaviorSubject<string>('2025');
  
  public headerLogo$ = this.headerLogoSubject.asObservable();
  public copyrightYear$ = this.copyrightYearSubject.asObservable();

  constructor(private http: HttpClient) {
    console.log('🔧 SystemSettingsService initialized');
    this.loadSettings();
  }

  getSettings(): Observable<any> {
    return this.http.get(`${this.apiUrl}`);
  }

  uploadHeaderLogo(file: File): Observable<any> {
    const formData = new FormData();
    formData.append('logo', file);
    
    return this.http.post(`${this.apiUrl}/header-logo`, formData);
  }

  updateSettings(settings: SystemSettings): Observable<any> {
    return this.http.put(`${this.apiUrl}`, settings);
  }

  updateHeaderLogo(logoUrl: string): void {
    // Convert relative API URLs to full URLs
    if (logoUrl.startsWith('/api/')) {
      logoUrl = `${environment.backendUrl}${logoUrl}`;
    }
    this.headerLogoSubject.next(logoUrl);
  }

  getCurrentHeaderLogo(): string {
    return this.headerLogoSubject.value;
  }
  
  updateCopyrightYear(year: string): void {
    this.copyrightYearSubject.next(year);
  }
  
  getCurrentCopyrightYear(): string {
    return this.copyrightYearSubject.value;
  }

  private loadSettings(): void {
    console.log('📡 Loading system settings...');
    this.getSettings().subscribe({
      next: (response) => {
        console.log('📋 Settings response:', response);
        if (response.success && response.data) {
          if (response.data.header_logo) {
            let logoUrl = response.data.header_logo;
            console.log('🖼️ Original logo URL:', logoUrl);
            // Convert relative API URLs to full URLs
            if (logoUrl.startsWith('/api/')) {
              logoUrl = `${environment.backendUrl}${logoUrl}`;
            }
            console.log('🖼️ Final logo URL:', logoUrl);
            this.updateHeaderLogo(logoUrl);
          }
          
          if (response.data.copyright_year) {
            console.log('📅 Loading copyright year:', response.data.copyright_year);
            this.updateCopyrightYear(response.data.copyright_year);
          }
        }
      },
      error: (error) => {
        console.error('❌ Failed to load system settings:', error);
      }
    });
  }
}