import {Routes} from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    title: 'Sanduwara Lanka — Sri Lankan Coconut Raw Materials',
    loadComponent: () => import('./pages/home').then((m) => m.HomePage),
  },
  {
    path: 'products',
    title: 'Products — Sanduwara Lanka',
    loadComponent: () => import('./pages/products').then((m) => m.ProductsPage),
  },
  {
    path: 'about',
    title: 'About Us — Sanduwara Lanka',
    loadComponent: () => import('./pages/about').then((m) => m.AboutPage),
  },
  {
    path: 'process',
    title: 'Our Process — Sanduwara Lanka',
    loadComponent: () => import('./pages/process').then((m) => m.ProcessPage),
  },
  {
    path: 'contact',
    title: 'Contact & Quotations — Sanduwara Lanka',
    loadComponent: () => import('./pages/contact').then((m) => m.ContactPage),
  },
  {
    path: 'inquiries',
    title: 'Inquiries Portal — Sanduwara Lanka',
    loadComponent: () => import('./pages/inquiries').then((m) => m.InquiriesPage),
  },
  {
    path: 'admin',
    title: 'Admin Panel — Sanduwara Lanka',
    loadComponent: () => import('./pages/admin').then((m) => m.AdminPage),
  },
  {
    path: 'privacy-policy',
    title: 'Privacy Policy — Sanduwara Lanka',
    data: {legalType: 'privacy'},
    loadComponent: () => import('./pages/legal').then((m) => m.LegalPage),
  },
  {
    path: 'terms-of-service',
    title: 'Terms of Service — Sanduwara Lanka',
    data: {legalType: 'terms'},
    loadComponent: () => import('./pages/legal').then((m) => m.LegalPage),
  },
  {
    path: '**',
    redirectTo: '',
  },
];
