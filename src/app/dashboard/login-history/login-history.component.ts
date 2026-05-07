import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { ThemeService } from '../../services/theme.service';
import { PaginationComponent } from '../../shared/pagination/pagination.component';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { environment } from '../../../environments/environment';

interface LoginHistoryRecord {
  id: number;
  student_id: string;
  student_name: string;
  action_type: 'LOGIN' | 'LOGOUT';
  login_time: string | null;
  logout_time: string | null;
  session_duration: number | null;
  ip_address: string;
  created_at: string;
}

interface LoginStats {
  today: {
    total_actions: number;
    logins: number;
    logouts: number;
    unique_students: number;
  };
  thisWeek: {
    total_actions: number;
    logins: number;
    logouts: number;
    unique_students: number;
  };
}

@Component({
  selector: 'app-login-history',
  standalone: true,
  imports: [CommonModule, FormsModule, PaginationComponent],
  templateUrl: './login-history.component.html',
  styleUrls: ['./login-history.component.css']
})
export class LoginHistoryComponent implements OnInit {
  loginHistory: LoginHistoryRecord[] = [];
  todayLoginData: LoginHistoryRecord[] = [];
  stats: LoginStats = {
    today: { total_actions: 0, logins: 0, logouts: 0, unique_students: 0 },
    thisWeek: { total_actions: 0, logins: 0, logouts: 0, unique_students: 0 }
  };

  // Pagination
  currentPage = 1;
  itemsPerPage = 10;
  totalItems = 0;
  totalPages = 0;

  // Filters
  searchTerm = '';
  dateFilter = '';
  actionFilter = '';
  userType = 'student'; // 'student' or 'faculty'

  // Loading states
  isLoading = false;
  isLoadingStats = false;
  isPrinting = false;

  constructor(
    private http: HttpClient,
    private themeService: ThemeService
  ) {}

  get isDarkMode(): boolean {
    return this.themeService.isDarkMode;
  }

  ngOnInit(): void {
    this.loadLoginHistory();
    this.loadStats();
  }

  loadLoginHistory(): void {
    this.isLoading = true;
    
    const params = new URLSearchParams({
      page: this.currentPage.toString(),
      limit: this.itemsPerPage.toString(),
      search: this.searchTerm,
      date: this.dateFilter,
      action: this.actionFilter,
      userType: this.userType
    });

    this.http.get<any>(`${environment.apiUrl}/login-history?${params}`).subscribe({
      next: (response) => {
        if (response.success) {
          this.loginHistory = response.data;
          this.totalItems = response.pagination.total;
          this.totalPages = response.pagination.totalPages;
        }
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading login history:', error);
        this.isLoading = false;
      }
    });
  }

  loadStats(): void {
    this.isLoadingStats = true;
    
    const params = new URLSearchParams({
      userType: this.userType
    });
    
    this.http.get<any>(`${environment.apiUrl}/login-history/stats?${params}`).subscribe({
      next: (response) => {
        if (response.success) {
          this.stats = response.stats;
        }
        this.isLoadingStats = false;
      },
      error: (error) => {
        console.error('Error loading stats:', error);
        this.isLoadingStats = false;
      }
    });
  }

  onSearch(): void {
    this.currentPage = 1;
    this.loadLoginHistory();
  }

  onFilterChange(): void {
    this.currentPage = 1;
    this.loadLoginHistory();
  }

  clearFilters(): void {
    this.searchTerm = '';
    this.dateFilter = '';
    this.actionFilter = '';
    this.currentPage = 1;
    this.loadLoginHistory();
  }

  onPageChange(page: number): void {
    this.currentPage = page;
    this.loadLoginHistory();
  }

  onItemsPerPageChange(newItemsPerPage: number): void {
    this.itemsPerPage = newItemsPerPage;
    this.currentPage = 1;
    this.loadLoginHistory();
  }

  onUserTypeChange(userType: 'student' | 'faculty'): void {
    this.userType = userType;
    this.currentPage = 1;
    this.loadLoginHistory();
    this.loadStats();
  }

  async printTodayLogins(): Promise<void> {
    this.isPrinting = true;
    
    try {
      // Load today's data
      const params = new URLSearchParams({
        userType: this.userType
      });
      const response = await this.http.get<any>(`${environment.apiUrl}/login-history/today?${params}`).toPromise();
      
      if (response.success) {
        this.todayLoginData = response.data;
        
        // Wait for DOM update
        setTimeout(async () => {
          await this.generatePDF();
          this.isPrinting = false;
        }, 100);
      } else {
        this.isPrinting = false;
      }
    } catch (error) {
      console.error('Error loading today\'s data:', error);
      this.isPrinting = false;
    }
  }

  private async generatePDF(): Promise<void> {
    const printElement = document.getElementById('print-content');
    if (!printElement) return;

    try {
      const canvas = await html2canvas(printElement, {
        scale: 2,
        useCORS: true,
        allowTaint: true
      });

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      
      const imgWidth = 210;
      const pageHeight = 295;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;
      let position = 0;

      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      while (heightLeft >= 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      const today = new Date().toISOString().split('T')[0];
      pdf.save(`login-history-${today}.pdf`);
    } catch (error) {
      console.error('Error generating PDF:', error);
    }
  }

  formatDateTime(dateTime: string | null): string {
    if (!dateTime) return 'N/A';
    return new Date(dateTime).toLocaleString();
  }

  formatDuration(minutes: number | null): string {
    if (!minutes) return 'N/A';
    
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    
    if (hours > 0) {
      return `${hours}h ${mins}m`;
    }
    return `${mins}m`;
  }

  getActionBadgeClass(action: string): string {
    const baseClasses = 'px-2 py-1 text-xs font-medium rounded-full';
    
    if (action === 'LOGIN') {
      return `${baseClasses} bg-green-100 text-green-800`;
    } else {
      return `${baseClasses} bg-red-100 text-red-800`;
    }
  }

  getTextClasses(): string {
    return this.isDarkMode ? 'text-white' : 'text-gray-900';
  }

  getSecondaryTextClasses(): string {
    return this.isDarkMode ? 'text-gray-400' : 'text-gray-600';
  }

  getCardClasses(): string {
    return this.isDarkMode 
      ? 'bg-gray-800 border-gray-700' 
      : 'bg-white border-gray-200';
  }

  getInputClasses(): string {
    return this.isDarkMode
      ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400'
      : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500';
  }

  getButtonClasses(): string {
    return this.isDarkMode
      ? 'bg-blue-600 hover:bg-blue-700 text-white'
      : 'bg-blue-600 hover:bg-blue-700 text-white';
  }

  getTableClasses(): string {
    return this.isDarkMode
      ? 'bg-gray-800 border-gray-700'
      : 'bg-white border-gray-200';
  }

  getTableRowClasses(): string {
    return this.isDarkMode
      ? 'border-gray-700 hover:bg-gray-700'
      : 'border-gray-200 hover:bg-gray-50';
  }

  // Helper methods for template
  getMath(): typeof Math {
    return Math;
  }

  getCurrentDate(): string {
    return new Date().toLocaleDateString('en-US', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  }

  getCurrentDateTime(): string {
    return new Date().toLocaleString();
  }
}