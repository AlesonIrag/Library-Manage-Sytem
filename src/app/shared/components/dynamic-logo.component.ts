import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SystemSettingsService } from '../../services/system-settings.service';

@Component({
  selector: 'app-dynamic-logo',
  standalone: true,
  imports: [CommonModule],
  template: `
    <img 
      [src]="logoUrl" 
      [alt]="altText" 
      [class]="cssClass"
      (error)="onImageError($event)"
    >
  `
})
export class DynamicLogoComponent implements OnInit {
  @Input() altText: string = 'Benedicto College Logo';
  @Input() cssClass: string = 'h-12 w-auto object-contain';
  
  logoUrl: string = 'assets/images/BcLogo.png';

  constructor(private systemSettingsService: SystemSettingsService) {}

  ngOnInit(): void {
    console.log('🖼️ DynamicLogoComponent initialized');
    this.systemSettingsService.headerLogo$.subscribe(logoUrl => {
      console.log('🖼️ Logo URL updated:', logoUrl);
      this.logoUrl = logoUrl;
    });
  }

  onImageError(event: any): void {
    console.warn('⚠️ Logo failed to load:', this.logoUrl);
    console.warn('Falling back to default logo');
    event.target.src = 'assets/images/BcLogo.png';
  }
}