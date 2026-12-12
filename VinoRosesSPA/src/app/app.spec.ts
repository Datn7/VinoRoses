import { provideZonelessChangeDetection } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { HomePage } from './pages/home-page';
import { I18nService } from './i18n/i18n.service';

describe('HomePage', () => {
  beforeEach(async () => {
    localStorage.clear(); // a saved language would otherwise carry over between tests
    await TestBed.configureTestingModule({
      imports: [HomePage],
      providers: [provideZonelessChangeDetection(), provideHttpClient()],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(HomePage);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('renders in Georgian by default with every product', async () => {
    const fixture = TestBed.createComponent(HomePage);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('h1')?.textContent).toContain('წითელი');
    expect(el.querySelectorAll('app-product-card').length).toBe(7);
    expect(el.querySelector('#digital')).not.toBeNull();
  });

  it('switches language', async () => {
    const fixture = TestBed.createComponent(HomePage);
    TestBed.inject(I18nService).set('ru');
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('h1')?.textContent).toContain('красной');
    expect(document.documentElement.lang).toBe('ru');
  });
});
