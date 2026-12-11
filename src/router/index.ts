import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '@/store/auth';
import { useNotification } from '@/composables/useNotification';

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  scrollBehavior(to, _from, savedPosition) {
    if (savedPosition) {
      return savedPosition;
    } else if (to.hash) {
      return {
        el: to.hash,
        behavior: 'smooth',
      };
    } else {
      return { top: 0, behavior: 'auto' };
    }
  },
  routes: [
    {
      path: '/',
      name: 'home',
      component: () => import('../views/Home/HomeView.vue'),
      meta: {
        title: 'FYNDRX | SAFEST AND MOST CONVENIENT ONLINE PHARMACY IN GHANA',
        description: 'Order your prescription medicine the most convenient way and have them delivered to your doorstep. Get online prescriptions through our free online consultation service and buy medicines at anytime and from anywhere you are in need. Search for medicines, upload prescriptions and find pharmacies near you. With multiple price options and flexible payments, there are no limits for you.',
      },
    },
    {
      path: '/about',
      name: 'about',
      component: () => import('../views/About/AboutView.vue'),
      meta: {
        title: 'About FyndRx | Safest and Most Convenient Online Pharmacy in Ghana',
        description: 'Learn about FyndRx, Ghana\'s safest and most convenient online pharmacy. Order prescriptions, consult pharmacists, and get medicine delivered to your doorstep. Discover our mission to make healthcare accessible to all.',
      },
    },
    {
      path: '/services',
      name: 'services',
      component: () => import('../views/Services/ServicesView.vue'),
      meta: {
        title: 'Our Services | FyndRx',
        description: 'Explore FyndRx services: online medicine ordering, prescription uploads, pharmacist consultations, pharmacy finder, telehealth, and secure health records.',
      },
    },
    {
      path: '/pharmacies/map',
      name: 'pharmacy-map',
      component: () => import('../views/PharmacyMapView.vue'),
      meta: {
        title: 'Pharmacy Map | FyndRx',
        description: 'Find pharmacies near you on the map. See open/closed status, delivery availability, and contact details at a glance.',
      },
    },
    {
      path: '/chat',
      name: 'ai-chat',
      component: () => import('../views/ChatPageView.vue'),
      meta: {
        title: 'Chat with Fynda | FyndRx',
        description: 'Ask Fynda, your FyndRx assistant, to compare medication prices, check stock, and find open pharmacies near you.',
        requiresAuth: false,
      },
    },
    {
      path: '/pharmacy/onboard',
      name: 'pharmacy-onboard',
      component: () => import('../views/Pharmacy/PharmacyOnboardingView.vue'),
      meta: {
        title: 'Join FyndRx as a Partner Pharmacy | FyndRx',
        description: 'Register your pharmacy on FyndRx and reach thousands of patients across Ghana.',
        requiresAuth: false,
      },
    },
    {
      path: '/contact',
      name: 'contact',
      component: () => import('../views/Contact/ContactView.vue'),
      meta: {
        title: 'Contact Us | FyndRx',
        description: 'Get in touch with FyndRx. Visit our offices in Tema and Tamale, send us an email, or call us. We are here to help with your healthcare needs.',
      },
    },
    {
      path: '/upload-prescription',
      name: 'upload-prescription',
      component: () => import('../views/PrescriptionUpload.vue'),
      meta: {
        title: 'Upload Prescription | FyndRx',
        description: 'Upload your prescription securely and let FyndRx help you find the best prices across partner pharmacies.',
        requiresAuth: true,
      },
    },
    {
      path: '/login',
      name: 'login',
      component: () => import('../views/Auth/LoginView.vue'),
      meta: {
        title: 'Login | FyndRx',
        description: 'Sign in to your FyndRx account to manage orders, prescriptions, and consultations.',
        requiresGuest: true,
      },
    },
    {
      path: '/register',
      name: 'register',
      component: () => import('../views/Auth/RegisterView.vue'),
      meta: {
        title: 'Create Account | FyndRx',
        description: 'Create your free FyndRx account to order medicines online, upload prescriptions, and access affordable healthcare.',
        requiresGuest: true,
      },
    },
    {
      path: '/add-phone',
      name: 'add-phone',
      component: () => import('../views/Auth/AddPhoneView.vue'),
      meta: {
        title: 'Add Phone Number | FyndRx',
        requiresAuth: true,
      },
    },
    {
      path: '/forgot-password',
      name: 'forgot-password',
      component: () => import('../views/Auth/ForgotPasswordView.vue'),
      meta: {
        title: 'Forgot Password | FyndRx',
        description: 'Reset your FyndRx password. Enter your email to receive a password reset link.',
        requiresGuest: true,
      },
    },
    {
      path: '/reset-password',
      name: 'reset-password',
      component: () => import('../views/Auth/ResetPasswordView.vue'),
      meta: {
        title: 'Reset Password | FyndRx',
        description: 'Set a new password for your FyndRx account.',
        requiresGuest: true,
      },
    },
    {
      path: '/dashboard',
      name: 'dashboard',
      component: () => import('../views/Dashboard/DashboardView.vue'),
      meta: {
        title: 'Dashboard | FyndRx',
        description: 'Your FyndRx dashboard. View orders, prescriptions, consultations, and manage your healthcare.',
        requiresAuth: true,
      },
    },
    {
      path: '/profile',
      name: 'profile',
      component: () => import('../views/ProfileView.vue'),
      meta: {
        title: 'My Profile | FyndRx',
        description: 'View and manage your FyndRx profile information.',
        requiresAuth: true,
      },
    },
    {
      path: '/profile/edit',
      name: 'edit-profile',
      component: () => import('../views/EditProfileView.vue'),
      meta: {
        title: 'Edit Profile | FyndRx',
        description: 'Update your FyndRx profile, personal details, and preferences.',
        requiresAuth: true,
      },
    },
    {
      path: '/profile/delete-account',
      name: 'delete-account',
      component: () => import('../views/DeleteAccountView.vue'),
      meta: {
        title: 'Delete Account | FyndRx',
        description: 'Permanently delete your FyndRx account.',
        requiresAuth: true,
      },
    },
    {
      path: '/profile/notification-settings',
      name: 'notification-settings',
      component: () => import('../views/NotificationSettingsView.vue'),
      meta: {
        title: 'Notification Settings | FyndRx',
        description: 'Choose how and when FyndRx contacts you.',
        requiresAuth: true,
      },
    },
    {
      path: '/profile/preferences',
      name: 'preferences',
      component: () => import('../views/PreferencesView.vue'),
      meta: {
        title: 'Preferences | FyndRx',
        description: 'Language, quiet hours, privacy and shopping preferences.',
        requiresAuth: true,
      },
    },
    {
      path: '/profile/security',
      name: 'security-settings',
      component: () => import('../views/SecuritySettingsView.vue'),
      meta: {
        title: 'Security | FyndRx',
        description: 'Manage your password and connected sign-in methods.',
        requiresAuth: true,
      },
    },
    {
      path: '/blog',
      name: 'blog',
      component: () => import('../views/BlogView.vue'),
      meta: {
        title: 'Blog | FyndRX',
        description:
          'Discover insights, updates, and stories from our team at FyndRX. Stay informed about healthcare trends, tips, and company news.',
      },
    },
    {
      path: '/blog/:slug',
      name: 'blog-post',
      component: () => import('../views/BlogPostView.vue'),
      meta: {
        title: 'Blog Post | FyndRX',
        description:
          'Read our latest blog post on FyndRX. Get insights about healthcare, wellness, and medical innovations.',
      },
    },
    {
      path: '/pharmacies',
      name: 'pharmacies',
      component: () => import('../views/PharmaciesView.vue'),
      meta: {
        title: 'Pharmacies | FyndRX',
        description: 'Find trusted pharmacies near you with our comprehensive directory.',
      },
    },
    {
      path: '/pharmacy/:id',
      name: 'pharmacy',
      component: () => import('../views/PharmacyView.vue'),
      meta: {
        title: 'Pharmacy Details | FyndRX',
        description:
          'View detailed information about this pharmacy, including services, reviews, and contact information.',
      },
    },
    {
      path: '/pharmacy/:pharmacyId/branch/:branchId',
      name: 'pharmacy-branch',
      component: () => import('../views/PharmacyBranchView.vue'),
      meta: {
        title: 'Branch Details | FyndRX',
        description: 'View branch-specific details, services, hours, and contact information.',
      },
    },
    {
      path: '/medications',
      name: 'medications',
      component: () => import('@/views/MedicationsView.vue'),
      meta: {
        title: 'Browse Medications | FyndRX',
        description: 'Browse and search for medications. Compare prices across pharmacies.',
        requiresAuth: false
      }
    },
    {
      path: '/favorites',
      name: 'favorites',
      component: () => import('@/views/FavoritesView.vue'),
      meta: {
        title: 'My Favorites | FyndRX',
        description: 'View your favorite medications and pharmacies',
        requiresAuth: true
      }
    },
    {
      path: '/price-alerts',
      name: 'price-alerts',
      component: () => import('@/views/PriceAlertsView.vue'),
      meta: {
        title: 'Price Alerts | FyndRX',
        description: "Medications you're watching for a price drop.",
        requiresAuth: true
      }
    },
    {
      path: '/medication/:id',
      name: 'MedicationDetail',
      component: () => import('@/views/MedicationDetail.vue'),
      meta: {
        title: 'Medication Details | FyndRX',
        requiresAuth: false
      }
    },
    {
      path: '/cart',
      name: 'cart',
      component: () => import('@/views/CartView.vue'),
      meta: {
        title: 'Shopping Cart | FyndRX',
        description: 'View and manage your shopping cart',
        requiresAuth: true
      }
    },
    {
      path: '/checkout',
      name: 'checkout',
      component: () => import('@/views/CheckoutView.vue'),
      meta: {
        title: 'Checkout | FyndRX',
        description: 'Complete your order',
        requiresAuth: true
      }
    },
    {
      path: '/telehealth',
      name: 'telehealth',
      component: () => import('../views/ConsultationLayout/ConsultationLanding.vue'),
      meta: {
        title: 'Telehealth Services | FyndRX',
        description: 'Quality healthcare from home. Connect with licensed doctors for online consultations and prescriptions.',
        requiresAuth: false
      }
    },
    {
      path: '/consultations/public',
      component: () => import('@/views/ConsultationLayout/PublicConsultationLayout.vue'),
      children: [
        {
          path: 'search',
          name: 'public-consultation-search',
          component: () => import('@/views/Public/PublicConsultationSearch.vue'),
          meta: {
            title: 'Track Consultation | FyndRX',
            requiresAuth: false
          }
        },
        {
          path: 'new',
          name: 'public-create-consultation',
          component: () => import('@/views/Public/PublicCreateConsultationView.vue'),
          meta: {
            title: 'New Consultation | FyndRX',
            requiresAuth: false
          }
        },
        {
          path: 'result',
          name: 'public-consultation-result',
          component: () => import('@/views/Public/PublicConsultationResultView.vue'),
          meta: {
            title: 'Consultation Details | FyndRX',
            requiresAuth: false
          }
        }
      ]
    },
    {
      path: '/consultations',
      name: 'consultations',
      component: () => import('@/views/ConsultationsView.vue'),
      meta: {
        title: 'Consultations | FyndRX',
        description: 'Manage your medical consultations',
        requiresAuth: true
      }
    },
    {
      path: '/consultations/new',
      name: 'create-consultation',
      component: () => import('@/views/CreateConsultationView.vue'),
      meta: {
        title: 'New Consultation | FyndRX',
        requiresAuth: true
      }
    },
    {
      path: '/consultations/:id',
      name: 'consultation-detail',
      component: () => import('@/views/ConsultationDetailView.vue'),
      meta: {
        title: 'Consultation Details | FyndRX',
        requiresAuth: true
      }
    },
    {
      path: '/consultations/:id/print',
      name: 'consultation-print',
      component: () => import('@/views/ConsultationPrintView.vue'),
      meta: {
        title: 'Print Consultation | FyndRX',
        requiresAuth: true
      }
    },
    {
      path: '/orders',
      name: 'orders',
      component: () => import('@/views/OrdersView.vue'),
      meta: {
        title: 'Order History | FyndRX',
        description: 'View and track your orders',
        requiresAuth: true
      }
    },
    {
      path: '/orders/:id',
      name: 'order-detail',
      component: () => import('@/views/OrderDetailView.vue'),
      meta: {
        title: 'Order Details | FyndRX',
        description: 'View order details and track status',
        requiresAuth: true
      }
    },
    {
      path: '/prescriptions',
      name: 'prescriptions',
      component: () => import('@/views/PrescriptionsView.vue'),
      meta: {
        title: 'My Prescriptions | FyndRX',
        description: 'View and manage your prescriptions',
        requiresAuth: true
      }
    },
    {
      path: '/transactions',
      name: 'transactions',
      component: () => import('@/views/TransactionsView.vue'),
      meta: {
        title: 'Transactions | FyndRX',
        description: 'View your payment history',
        requiresAuth: true
      }
    },
    {
      path: '/notifications',
      name: 'notifications',
      component: () => import('@/views/NotificationsView.vue'),
      meta: {
        title: 'Notifications | FyndRX',
        description: 'Stay updated on your orders and account activity',
        requiresAuth: true
      }
    },
    {
      path: '/receipt/:reference',
      name: 'receipt',
      component: () => import('@/views/ReceiptView.vue'),
      meta: {
        title: 'Receipt | FyndRx',
        description: 'View your FyndRx digital receipt for POS and online transactions.',
        requiresAuth: false,
      },
    },
    {
      path: '/payment/callback',
      name: 'payment-callback',
      component: () => import('@/views/PaymentCallbackView.vue'),
      meta: {
        title: 'Payment Processing | FyndRX',
        description: 'Processing your payment'
      }
    },
    {
      path: '/help',
      name: 'help',
      component: () => import('@/views/Support/HelpCenter.vue'),
      meta: {
        title: 'Help Center | FyndRX',
        description: 'Get help and support for your FyndRX experience. Find answers to frequently asked questions and contact our support team.'
      }
    },
    {
      path: '/download',
      name: 'download-app',
      component: () => import('@/views/Support/DownloadAppView.vue'),
      meta: {
        title: 'Download the FyndRx App | iOS & Android',
        description: 'Get the FyndRx app on the App Store or Google Play.'
      }
    },
    {
      path: '/how-to-use',
      name: 'how-to-use',
      component: () => import('@/views/Support/HowToUseView.vue'),
      meta: {
        title: 'How to Use FyndRx | Step-by-Step Guide',
        description: 'Learn how to use FyndRx step by step — create an account, search and compare medication prices, upload prescriptions, book teleconsultations, checkout, and track your delivery.'
      }
    },
    {
      path: '/how-to-use/:slug',
      name: 'how-to-guide-detail',
      component: () => import('@/views/Support/HowToGuideDetailView.vue'),
      meta: {
        title: 'How to Use FyndRx | Guide',
        description: 'A step-by-step FyndRx guide.'
      }
    },
    {
      path: '/faq',
      name: 'faq',
      component: () => import('@/views/FAQView.vue'),
      meta: {
        title: 'FAQ | FyndRX',
        description: 'Frequently asked questions about FyndRx ePharmacy platform. Find answers about orders, prescriptions, payments, and more.'
      }
    },
    {
      path: '/report',
      name: 'report',
      component: () => import('@/views/Support/ReportProblem.vue'),
      meta: {
        title: 'Report a Problem | FyndRx',
        description: 'Encountered an issue on FyndRx? Report bugs, service problems, account issues, or pharmacy complaints here. Our team reviews every report.'
      }
    },
    {
      path: '/feedback',
      name: 'feedback',
      component: () => import('@/views/Support/Feedback.vue'),
      meta: {
        title: 'Feedback | FyndRX',
        description: 'Share your feedback with us. Help us improve FyndRX by sharing your thoughts and suggestions.'
      }
    },
    {
      path: '/terms',
      name: 'terms',
      component: () => import('@/views/Legal/TermsOfService.vue'),
      meta: {
        title: 'Terms of Service',
        description: 'Terms and conditions for using FyndRx services'
      }
    },
    {
      path: '/privacy',
      name: 'privacy',
      component: () => import('@/views/Legal/PrivacyPolicy.vue'),
      meta: {
        title: 'Privacy Policy',
        description: 'Privacy policy and data protection information'
      }
    },
    {
      path: '/cookies',
      name: 'cookies',
      component: () => import('@/views/Legal/CookiePolicy.vue'),
      meta: {
        title: 'Cookie Policy',
        description: 'Information about how we use cookies'
      }
    },
    {
      path: '/accessibility',
      name: 'accessibility',
      component: () => import('@/views/Legal/Accessibility.vue'),
      meta: {
        title: 'Accessibility',
        description: 'Our commitment to accessibility'
      }
    },
    {
      path: '/sitemap',
      name: 'sitemap',
      component: () => import('@/views/Legal/Sitemap.vue'),
      meta: {
        title: 'Sitemap | FyndRx',
        description: 'Browse every page on FyndRx — medication search, pharmacy finder, prescriptions, teleconsultations, account management, and support.'
      }
    },
    {
      path: '/email-gallery',
      name: 'email-gallery',
      component: () => import('../views/EmailGalleryView.vue'),
      meta: {
        title: 'Email Template Gallery | FyndRX',
        description: 'Preview and manage system email templates.',
        requiresAuth: true,
      },
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: () => import('../views/NotFound/NotFoundView.vue'),
      meta: {
        title: 'Page Not Found | FyndRx',
        description: 'The page you are looking for could not be found. Return to FyndRx home page.',
      },
    },
  ],
});

// Navigation guard — uses Vue Router 4 return-value pattern (not the legacy next() callback).
// Mixing async/await with next() causes a double-resolve race: the async function's Promise
// resolves with `undefined` at the same time next() is called, leaving the router in a stale
// state where the URL updates but the component tree does not swap.
router.beforeEach(async (to) => {
  // Update page title
  document.title = (to.meta.title as string) || 'FyndRx';

  // Update meta description
  const description = to.meta.description as string;
  if (description) {
    let metaDesc = document.querySelector('meta[name="description"]') as HTMLMetaElement | null;
    if (!metaDesc) {
      metaDesc = document.createElement('meta');
      metaDesc.name = 'description';
      document.head.appendChild(metaDesc);
    }
    metaDesc.content = description;
  }

  const authStore = useAuthStore();

  // Initialize auth if needed (wait for silent refresh to complete on app boot)
  if (!authStore.isInitialized) {
    await authStore.checkAuth();
  }

  const isAuthenticated = authStore.isAuthenticated;

  // Check if route requires authentication
  if (to.meta.requiresAuth && !isAuthenticated) {
    return { name: 'login', query: { redirect: to.fullPath } };
  }

  // Check if route requires guest (not authenticated)
  if (to.meta.requiresGuest && isAuthenticated) {
    return { name: 'home' };
  }

  // If authenticated but user details are missing after a page reload, fetch them now.
  // This runs in-guard rather than background so the page has user data when it mounts.
  if (isAuthenticated && !authStore.user) {
    try {
      await authStore.fetchUserDetails();
    } catch {
      // Token may have expired; the 401 interceptor dispatches auth:unauthorized which
      // triggers logout + redirect — no manual handling needed here.
    }
  }

  // Accounts without a phone number (Google/Facebook sign-ups) must add one before
  // using the app. The add-phone page itself stays reachable.
  if (isAuthenticated && authStore.user?.needs_phone && to.name !== 'add-phone') {
    return { name: 'add-phone', query: { redirect: to.fullPath } };
  }

  // Returning undefined (implicit) = proceed normally
});

// Toasts (esp. errors, which no longer auto-dismiss) shouldn't follow the user
// to a page they've navigated away from.
router.afterEach(() => {
  useNotification().clearAll();
});

export default router;
