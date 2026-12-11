<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { RouterLink } from 'vue-router';
import QRCode from 'qrcode';
import logoIcon from '@/assets/logo/logo_icon_white_plain_bg.png';
import appStoreBanner from '@/assets/appstore_banner.svg';
import playStoreBanner from '@/assets/playstore_banner.svg';
import { informationService, type AppSettings } from '@/services/informationService';
import { useSeoMeta } from '@/composables/useSeoMeta';
import { useInView } from '@/composables/useInView';

useSeoMeta({
  title: 'Download the FyndRx App | iOS & Android',
  description:
    'Get the FyndRx app on the App Store or Google Play. Compare medicine prices, upload prescriptions, talk to a doctor and track your delivery from your phone.',
  keywords: 'FyndRx app, download FyndRx, FyndRx iOS, FyndRx Android, pharmacy app Ghana',
  ogType: 'website',
});

/* ---------- store links (admin-managed) ---------- */
const settings = ref<AppSettings | null>(null);

const usable = (link?: string) => (link && link !== '#' ? link : '');
const appStoreUrl = computed(() => usable(settings.value?.links.app_store));
const playStoreUrl = computed(() => usable(settings.value?.links.play_store));

onMounted(async () => {
  try {
    settings.value = await informationService.getAppSettings();
  } catch (error) {
    console.error('Failed to load app settings for download page:', error);
  }
});

/* ---------- which phone is the visitor holding? ---------- */
type Platform = 'ios' | 'android' | 'desktop';
const platform = ref<Platform>('desktop');

onMounted(() => {
  const ua = navigator.userAgent || '';
  // iPadOS reports itself as a Mac, so also check for touch support.
  if (/iPhone|iPad|iPod/i.test(ua) || (/Macintosh/i.test(ua) && navigator.maxTouchPoints > 1)) platform.value = 'ios';
  else if (/Android/i.test(ua)) platform.value = 'android';
});

const stores = computed(() => {
  const list = [
    {
      key: 'ios' as const,
      name: 'App Store',
      device: 'iPhone & iPad',
      url: appStoreUrl.value,
      badge: appStoreBanner,
      alt: 'Download on the App Store',
    },
    {
      key: 'android' as const,
      name: 'Google Play',
      device: 'Android phones & tablets',
      url: playStoreUrl.value,
      badge: playStoreBanner,
      alt: 'Get it on Google Play',
    },
  ];
  // The visitor's own store goes first.
  return platform.value === 'android' ? list.reverse() : list;
});

const greeting = computed(() => {
  if (platform.value === 'ios') return 'Looks like you’re on an iPhone — the App Store is one tap away.';
  if (platform.value === 'android') return 'Looks like you’re on Android — Google Play is one tap away.';
  return 'Open this page on your phone, or send yourself the link below.';
});

/* ---------- QR for desktop visitors ---------- */
// Scanning on a phone lands on this page, which then shows that phone's own store.
const qrSvg = ref('');

onMounted(async () => {
  try {
    qrSvg.value = await QRCode.toString(window.location.origin + '/download', {
      type: 'svg',
      margin: 0,
      errorCorrectionLevel: 'M',
      color: { dark: '#0f2250', light: '#0000' },
    });
  } catch (error) {
    console.error('Failed to build QR code:', error);
  }
});

/* ---------- send the link to my phone ---------- */
const copied = ref(false);
let copiedTimer: ReturnType<typeof setTimeout> | undefined;

const pageUrl = () => window.location.href;

const shareLink = async () => {
  const data = { title: 'FyndRx app', text: 'Get the FyndRx app', url: pageUrl() };
  try {
    if (navigator.share) {
      await navigator.share(data);
      return;
    }
    await navigator.clipboard.writeText(data.url);
    copied.value = true;
    clearTimeout(copiedTimer);
    copiedTimer = setTimeout(() => (copied.value = false), 2200);
  } catch {
    /* share sheet dismissed — nothing to do */
  }
};

/* ---------- feature tour driving the phone screen ---------- */
interface Feature {
  id: string;
  title: string;
  body: string;
  icon: string;
}

const features: Feature[] = [
  {
    id: 'compare',
    title: 'Compare prices',
    body: 'See the same medicine across nearby pharmacies and pick the best deal.',
    icon: 'M21 21l-4.35-4.35M11 19a8 8 0 100-16 8 8 0 000 16z',
  },
  {
    id: 'prescription',
    title: 'Snap a prescription',
    body: 'Photograph it once. Pharmacies quote you without you leaving the sofa.',
    icon: 'M3 9a2 2 0 012-2h.93a2 2 0 001.66-.9l.82-1.2A2 2 0 0110.07 4h3.86a2 2 0 011.66.9l.82 1.2a2 2 0 001.66.9H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9zM15 13a3 3 0 11-6 0 3 3 0 016 0z',
  },
  {
    id: 'doctor',
    title: 'Talk to a doctor',
    body: 'Start a teleconsultation and get a prescription sent straight to the app.',
    icon: 'M8 10h.01M12 10h.01M16 10h.01M21 12c0 4.42-4.03 8-9 8a9.9 9.9 0 01-4-.84L3 20l1.3-3.9A7.6 7.6 0 013 12c0-4.42 4.03-8 9-8s9 3.58 9 8z',
  },
  {
    id: 'track',
    title: 'Track delivery',
    body: 'Watch your order move from pharmacy to doorstep in real time.',
    icon: 'M9 20l-5.45-2.73A1 1 0 013 16.38V5.62a1 1 0 011.45-.9L9 7m0 13l6-3m-6 3V7m6 10l4.55 2.28A1 1 0 0021 18.38V7.62a1 1 0 00-.55-.9L15 4m0 13V4M9 7l6-3',
  },
];

const active = ref(0);
const paused = ref(false);
let rotator: ReturnType<typeof setInterval> | undefined;
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const select = (i: number) => {
  active.value = i;
  // A deliberate choice stops the auto-rotation for good.
  paused.value = true;
};

onMounted(() => {
  if (reducedMotion()) return;
  rotator = setInterval(() => {
    if (!paused.value) active.value = (active.value + 1) % features.length;
  }, 3800);
});

onBeforeUnmount(() => {
  clearInterval(rotator);
  clearTimeout(copiedTimer);
});

/* ---------- reveal on scroll ---------- */
const stepsRef = ref<HTMLElement | null>(null);
const { inView: stepsIn } = useInView(stepsRef);

const steps = [
  { n: '1', title: 'Install', body: 'Tap your store above and install FyndRx. It’s free.' },
  { n: '2', title: 'Sign in', body: 'Use your existing account, or create one with Google, Facebook or your phone number.' },
  { n: '3', title: 'Feel better', body: 'Search, order, consult. Everything you did on the web is waiting for you.' },
];
</script>

<template>
  <div class="relative min-h-screen overflow-hidden bg-gradient-to-b from-brand-50 via-white to-accent-50 dark:from-gray-900 dark:via-gray-900 dark:to-gray-900">
    <!-- soft orbs -->
    <div class="absolute rounded-full pointer-events-none -top-40 -left-32 h-[28rem] w-[28rem] bg-brand-500/10 blur-3xl dark:bg-brand-500/15" aria-hidden="true"></div>
    <div class="absolute rounded-full pointer-events-none top-1/3 -right-40 h-[26rem] w-[26rem] bg-accent-500/10 blur-3xl dark:bg-accent-500/10" aria-hidden="true"></div>

    <div class="relative px-4 pt-28 pb-20 mx-auto max-w-7xl sm:px-6 lg:px-8 lg:pt-36">
      <!-- ================= HERO ================= -->
      <section class="grid items-center gap-14 lg:grid-cols-[1.05fr_0.95fr]">
        <div class="text-center lg:text-left">
          <h1 class="text-4xl font-extrabold leading-[1.08] tracking-tight text-gray-900 sm:text-5xl lg:text-6xl dark:text-white motion-safe:animate-fade-up">
            Your pharmacy,<br />
            <span class="text-brand-500">now in your </span><span class="relative text-accent-500">pocket<svg class="absolute left-0 w-full -bottom-2 text-accent-500/60" viewBox="0 0 120 8" preserveAspectRatio="none" aria-hidden="true"><path d="M2 5 C 30 1, 60 8, 118 3" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" /></svg></span>.
          </h1>
          <p class="max-w-xl mx-auto mt-6 text-lg leading-relaxed text-gray-600 dark:text-gray-300 lg:mx-0 motion-safe:animate-fade-up" style="animation-delay: 100ms">
            Compare prices, upload prescriptions, see a doctor and follow your delivery — all from one tap on your home screen.
          </p>

          <p class="mt-8 text-sm font-medium text-gray-700 dark:text-gray-200 motion-safe:animate-fade-up" style="animation-delay: 180ms" aria-live="polite">
            {{ greeting }}
          </p>

          <!-- Store buttons -->
          <ul class="flex flex-col items-center gap-4 mt-4 sm:flex-row sm:justify-center lg:justify-start motion-safe:animate-fade-up" style="animation-delay: 240ms">
            <li v-for="(store, i) in stores" :key="store.key" class="relative">
              <component
                :is="store.url ? 'a' : 'div'"
                v-bind="store.url ? { href: store.url, target: '_blank', rel: 'noopener noreferrer' } : {}"
                class="relative block rounded-xl transition duration-200 ease-out-quart focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-500/40"
                :class="[
                  store.url ? 'hover:-translate-y-1 hover:shadow-float' : 'cursor-default',
                  store.key === platform ? 'ring-2 ring-brand-500 ring-offset-4 ring-offset-white dark:ring-offset-gray-900' : '',
                ]"
                :aria-label="store.url ? store.alt : `${store.name} — coming soon`"
              >
                <img :src="store.badge" :alt="store.alt" class="w-auto h-14" :class="{ 'opacity-40 grayscale': !store.url }" />
                <span
                  v-if="!store.url"
                  class="absolute inset-0 flex items-center justify-center rounded-xl bg-gray-900/55 text-xs font-semibold text-white backdrop-blur-[2px]"
                >Coming soon</span>
              </component>
              <span
                v-if="store.key === platform && i === 0"
                class="absolute px-2 py-0.5 text-[11px] font-semibold text-white rounded-full -top-3 left-3 bg-brand-500"
              >For your phone</span>
            </li>
          </ul>

          <!-- send-to-phone -->
          <div class="flex flex-wrap items-center justify-center gap-3 mt-8 lg:justify-start motion-safe:animate-fade-up" style="animation-delay: 300ms">
            <button
              type="button"
              class="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold transition rounded-full text-brand-600 bg-white/80 ring-1 ring-brand-500/25 hover:bg-white hover:ring-brand-500/50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-500/30 dark:bg-gray-800/80 dark:text-brand-300"
              @click="shareLink"
            >
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8.7 10.7l6.6-3.4m-6.6 6l6.6 3.4M18 5a3 3 0 11-6 0 3 3 0 016 0zM9 12a3 3 0 11-6 0 3 3 0 016 0zm12 7a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
              {{ copied ? 'Link copied — paste it on your phone' : 'Send this page to my phone' }}
            </button>
          </div>

          <!-- Desktop only: scan with a phone camera -->
          <div v-if="platform === 'desktop' && qrSvg" class="inline-flex items-center gap-5 p-4 mt-8 text-left bg-white/70 backdrop-blur-md shadow-card ring-1 ring-white/70 rounded-3xl dark:bg-gray-800/70 dark:ring-gray-700 motion-safe:animate-fade-up" style="animation-delay: 360ms">
            <div class="qr w-28 h-28 p-2 bg-white rounded-2xl ring-1 ring-brand-500/15" role="img" aria-label="QR code that opens this page on your phone" v-html="qrSvg"></div>
            <div class="max-w-[12rem]">
              <p class="font-bold text-gray-900 dark:text-white">Scan with your phone</p>
              <p class="mt-1 text-sm text-gray-600 dark:text-gray-300">Point your camera here and we’ll open the right store for you.</p>
            </div>
          </div>
        </div>

        <!-- ================= PHONE ================= -->
        <div class="relative flex justify-center motion-safe:animate-fade-up" style="animation-delay: 150ms">
          <!-- brand blocks, like the home hero -->
          <div class="absolute hidden rounded-[2.5rem] bg-brand-500 sm:block bottom-6 left-6 h-2/3 w-1/2 -z-0" aria-hidden="true"></div>
          <div class="absolute hidden rounded-[2.5rem] bg-accent-500 sm:block top-6 right-6 h-1/2 w-2/5 -z-0" aria-hidden="true"></div>

          <div
            class="relative z-10 w-[17rem] sm:w-[19rem] aspect-[9/18.5] rounded-[2.6rem] border-[9px] border-gray-900 bg-gray-900 shadow-float motion-safe:animate-float-y"
            @mouseenter="paused = true"
            @mouseleave="paused = false"
          >
            <div class="absolute z-20 w-24 h-5 -translate-x-1/2 bg-gray-900 rounded-full left-1/2 top-2" aria-hidden="true"></div>

            <div class="relative flex flex-col w-full h-full overflow-hidden rounded-[1.9rem] bg-slate-50 dark:bg-slate-900">
              <!-- app bar -->
              <div class="flex items-center gap-2 px-4 pt-9 pb-3 bg-brand-500">
                <img :src="logoIcon" alt="" class="object-contain w-7 h-7" />
                <span class="text-sm font-bold text-white">FyndRx</span>
                <span class="w-2 h-2 ml-auto rounded-full bg-accent-500"></span>
              </div>

              <!-- screens -->
              <div class="relative flex-1">
                <Transition name="screen" mode="out-in">
                  <!-- compare -->
                  <div v-if="active === 0" key="compare" class="absolute inset-0 p-4 space-y-3">
                    <p class="text-xs font-semibold text-slate-500">Paracetamol 500mg</p>
                    <div v-for="(row, i) in [{ n: 'Healthline Pharmacy', p: '₵ 12.00', d: '0.8 km', best: true }, { n: 'CityMed', p: '₵ 14.50', d: '1.6 km' }, { n: 'Wellcare', p: '₵ 15.00', d: '2.4 km' }]" :key="i"
                      class="flex items-center gap-3 p-3 bg-white shadow-sm rounded-2xl dark:bg-slate-800"
                      :class="row.best ? 'ring-2 ring-brand-500' : ''">
                      <div class="flex items-center justify-center w-9 h-9 text-xs font-bold rounded-xl bg-brand-50 text-brand-600">Rx</div>
                      <div class="flex-1 min-w-0">
                        <p class="text-xs font-semibold truncate text-slate-800 dark:text-white">{{ row.n }}</p>
                        <p class="text-[10px] text-slate-500">{{ row.d }}<span v-if="row.best" class="ml-1 font-semibold text-accent-600">· Best price</span></p>
                      </div>
                      <p class="text-sm font-bold text-brand-600">{{ row.p }}</p>
                    </div>
                  </div>

                  <!-- prescription -->
                  <div v-else-if="active === 1" key="rx" class="absolute inset-0 flex flex-col items-center justify-center p-4 text-center">
                    <div class="relative flex items-center justify-center w-40 h-48 bg-white shadow-card rounded-2xl dark:bg-slate-800">
                      <div class="absolute inset-3 space-y-2">
                        <div class="w-1/2 h-2 rounded bg-slate-200 dark:bg-slate-600"></div>
                        <div class="h-2 rounded bg-slate-200 dark:bg-slate-600"></div>
                        <div class="w-5/6 h-2 rounded bg-slate-200 dark:bg-slate-600"></div>
                        <div class="h-2 rounded bg-slate-200 dark:bg-slate-600"></div>
                        <div class="w-2/3 h-2 rounded bg-slate-200 dark:bg-slate-600"></div>
                      </div>
                      <span class="scan-line" aria-hidden="true"></span>
                      <span class="absolute w-5 h-5 border-t-4 border-l-4 rounded-tl-lg top-1 left-1 border-accent-500"></span>
                      <span class="absolute w-5 h-5 border-t-4 border-r-4 rounded-tr-lg top-1 right-1 border-accent-500"></span>
                      <span class="absolute w-5 h-5 border-b-4 border-l-4 rounded-bl-lg bottom-1 left-1 border-accent-500"></span>
                      <span class="absolute w-5 h-5 border-b-4 border-r-4 rounded-br-lg bottom-1 right-1 border-accent-500"></span>
                    </div>
                    <p class="mt-5 text-xs font-semibold text-slate-700 dark:text-slate-200">Quotes arriving from 3 pharmacies…</p>
                  </div>

                  <!-- doctor -->
                  <div v-else-if="active === 2" key="doctor" class="absolute inset-0 flex flex-col justify-end gap-2 p-4">
                    <div class="max-w-[80%] px-3 py-2 text-xs rounded-2xl rounded-bl-md bg-white shadow-sm text-slate-700 dark:bg-slate-800 dark:text-slate-100">Hello, how can I help today?</div>
                    <div class="max-w-[80%] px-3 py-2 ml-auto text-xs text-white rounded-2xl rounded-br-md bg-brand-500">I’ve had a headache since morning.</div>
                    <div class="max-w-[85%] px-3 py-2 text-xs rounded-2xl rounded-bl-md bg-white shadow-sm text-slate-700 dark:bg-slate-800 dark:text-slate-100">I’ll send a prescription to your app in a moment.</div>
                    <div class="flex items-center gap-1 px-3 py-2 bg-white shadow-sm w-fit rounded-2xl dark:bg-slate-800" aria-hidden="true">
                      <span class="dot"></span><span class="dot" style="animation-delay: 150ms"></span><span class="dot" style="animation-delay: 300ms"></span>
                    </div>
                  </div>

                  <!-- tracking -->
                  <div v-else key="track" class="absolute inset-0 flex flex-col p-4">
                    <div class="relative flex-1 overflow-hidden rounded-2xl bg-brand-50 dark:bg-slate-800">
                      <svg class="absolute inset-0 w-full h-full" viewBox="0 0 200 160" preserveAspectRatio="none" aria-hidden="true">
                        <path d="M20 130 C 60 130, 60 60, 100 70 S 150 30, 180 30" fill="none" stroke="#246BFD" stroke-width="3" stroke-dasharray="6 6" stroke-linecap="round" class="route" />
                        <circle cx="20" cy="130" r="6" fill="#246BFD" />
                        <circle cx="180" cy="30" r="7" fill="#FE9615" />
                      </svg>
                    </div>
                    <div class="p-3 mt-3 bg-white shadow-sm rounded-2xl dark:bg-slate-800">
                      <p class="text-xs font-semibold text-slate-800 dark:text-white">Your order is on the way</p>
                      <div class="h-1.5 mt-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700"><div class="w-2/3 h-full rounded-full bg-accent-500"></div></div>
                      <p class="mt-1.5 text-[10px] text-slate-500">Arriving in about 12 min</p>
                    </div>
                  </div>
                </Transition>
              </div>

              <!-- bottom nav dots mirror the tour -->
              <div class="flex items-center justify-around py-3 bg-white border-t border-slate-100 dark:bg-slate-800 dark:border-slate-700" aria-hidden="true">
                <span v-for="(f, i) in features" :key="f.id" class="w-5 h-5 rounded-full transition-colors duration-300" :class="i === active ? 'bg-brand-500 shadow-glow-brand' : 'bg-slate-200 dark:bg-slate-600'"></span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- ================= FEATURE TOUR ================= -->
      <section class="mt-24 lg:mt-32" aria-labelledby="tour-heading">
        <h2 id="tour-heading" class="max-w-2xl mx-auto text-3xl font-extrabold tracking-tight text-center text-gray-900 sm:text-4xl dark:text-white">
          Tap around — the phone is listening
        </h2>
        <p class="max-w-xl mx-auto mt-3 text-center text-gray-600 dark:text-gray-300">Pick a feature and watch the app screen change.</p>

        <div class="grid gap-4 mt-10 sm:grid-cols-2 lg:grid-cols-4" role="tablist" aria-label="App features">
          <button
            v-for="(f, i) in features"
            :key="f.id"
            type="button"
            role="tab"
            :aria-selected="i === active"
            class="p-5 text-left transition duration-300 border rounded-3xl ease-out-quart focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-500/30"
            :class="i === active
              ? 'bg-brand-500 border-brand-500 text-white shadow-glow-brand -translate-y-1'
              : 'bg-white/70 backdrop-blur-md border-white/70 shadow-card hover:shadow-card-hover hover:-translate-y-0.5 text-gray-900 dark:bg-gray-800/70 dark:border-gray-700 dark:text-white'"
            @click="select(i)"
          >
            <span class="flex items-center justify-center w-11 h-11 rounded-2xl" :class="i === active ? 'bg-white/20' : 'bg-accent-500/15 text-accent-600'">
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" :d="f.icon" /></svg>
            </span>
            <span class="block mt-4 text-lg font-bold">{{ f.title }}</span>
            <span class="block mt-1 text-sm leading-relaxed" :class="i === active ? 'text-white/85' : 'text-gray-600 dark:text-gray-300'">{{ f.body }}</span>
          </button>
        </div>
      </section>

      <!-- ================= STEPS ================= -->
      <section ref="stepsRef" class="mt-24 lg:mt-32" :class="{ 'is-in': stepsIn }" aria-labelledby="steps-heading">
        <h2 id="steps-heading" class="text-3xl font-extrabold tracking-tight text-center text-gray-900 sm:text-4xl dark:text-white">Three taps to better health</h2>
        <ol class="grid gap-6 mt-10 md:grid-cols-3">
          <li
            v-for="(s, i) in steps"
            :key="s.n"
            class="step relative p-6 bg-white/70 backdrop-blur-md shadow-card ring-1 ring-white/70 rounded-3xl dark:bg-gray-800/70 dark:ring-gray-700"
            :style="{ '--d': `${i * 120}ms` }"
          >
            <span class="flex items-center justify-center w-10 h-10 text-lg font-extrabold text-white rounded-full bg-accent-500">{{ s.n }}</span>
            <h3 class="mt-4 text-xl font-bold text-gray-900 dark:text-white">{{ s.title }}</h3>
            <p class="mt-1 text-gray-600 dark:text-gray-300">{{ s.body }}</p>
          </li>
        </ol>
      </section>

      <!-- ================= CLOSING ================= -->
      <section class="p-8 mt-24 text-center text-white shadow-float rounded-[2rem] bg-gray-900 sm:p-12 lg:mt-32">
        <h2 class="text-2xl font-extrabold sm:text-3xl">Not ready to install?</h2>
        <p class="max-w-lg mx-auto mt-2 text-gray-300">The full FyndRx experience works in any browser too. Same account, same orders.</p>
        <div class="flex flex-wrap justify-center gap-3 mt-6">
          <RouterLink to="/medications" class="px-6 py-3 font-semibold text-white transition rounded-full bg-brand-500 hover:bg-brand-600 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/40">Browse medications</RouterLink>
          <RouterLink to="/how-to-use" class="px-6 py-3 font-semibold text-white transition rounded-full ring-1 ring-white/30 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/40">How it works</RouterLink>
        </div>
      </section>
    </div>
  </div>
</template>

<style scoped>
/* QR svg ships with a viewBox only, so let it fill its tile */
.qr :deep(svg) {
  display: block;
  width: 100%;
  height: 100%;
}

/* screen swap inside the phone */
.screen-enter-active,
.screen-leave-active {
  transition: opacity 0.28s cubic-bezier(0.25, 1, 0.5, 1), transform 0.28s cubic-bezier(0.25, 1, 0.5, 1);
}
.screen-enter-from {
  opacity: 0;
  transform: translateY(10px);
}
.screen-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}

/* prescription scanner */
.scan-line {
  position: absolute;
  left: 0.5rem;
  right: 0.5rem;
  height: 3px;
  border-radius: 9999px;
  background: #fe9615;
  box-shadow: 0 0 12px 2px rgb(254 150 21 / 0.6);
  animation: scan 2.2s ease-in-out infinite;
}
@keyframes scan {
  0%, 100% { top: 10%; }
  50% { top: 88%; }
}

/* typing dots */
.dot {
  width: 6px;
  height: 6px;
  border-radius: 9999px;
  background: #94a3b8;
  animation: blink 1s ease-in-out infinite;
}
@keyframes blink {
  0%, 100% { opacity: 0.3; }
  50% { opacity: 1; }
}

/* delivery route draws itself */
.route {
  animation: dash 1.4s linear infinite;
}
@keyframes dash {
  to { stroke-dashoffset: -24; }
}

/* steps rise in once */
.step {
  opacity: 0;
  transform: translateY(18px);
}
.is-in .step {
  opacity: 1;
  transform: none;
  transition: opacity 0.6s cubic-bezier(0.16, 1, 0.3, 1) var(--d), transform 0.6s cubic-bezier(0.16, 1, 0.3, 1) var(--d);
}

@media (prefers-reduced-motion: reduce) {
  .scan-line, .dot, .route { animation: none; }
  .scan-line { top: 50%; }
  .step { opacity: 1; transform: none; }
  .screen-enter-active, .screen-leave-active { transition: none; }
}
</style>
