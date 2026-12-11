<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { RouterLink } from 'vue-router';
import logoIcon from '@/assets/logo/logo_icon_white_plain_bg.png';
import qrCode from '@/assets/fyndrx-website-qr.svg';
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

const screenMeta = [
  { title: 'Compare prices', sub: '3 pharmacies near you' },
  { title: 'Prescription', sub: 'Snap it once, get quotes' },
  { title: 'Consultation', sub: 'Online now' },
  { title: 'Order #FX-2048', sub: 'Out for delivery' },
];

// Delivery route in map coordinates (pharmacy bottom-left → home top-right).
const routePath = 'M24 206 V160 Q24 150 34 150 H74 Q84 150 84 140 V100 Q84 90 94 90 H134 Q144 90 144 80 V40 Q144 30 154 30 H176';
const routeEl = ref<SVGPathElement | null>(null);
const riderRest = ref({ x: 84, y: 100 });
// Reduced motion: park the rider where the animation would have ended (62% of the route).
watch(routeEl, (el) => {
  if (!el) return;
  const pt = el.getPointAtLength(el.getTotalLength() * 0.62);
  riderRest.value = { x: pt.x, y: pt.y };
});
const prefersReduced = ref(false);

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
  prefersReduced.value = reducedMotion();
  if (prefersReduced.value) return;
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
          <div v-if="platform === 'desktop'" class="relative flex items-center gap-5 p-5 pr-6 mt-10 text-left bg-white/70 backdrop-blur-md shadow-card ring-1 ring-white/70 w-fit rounded-[2rem] mx-auto lg:mx-0 dark:bg-gray-800/70 dark:ring-gray-700 motion-safe:animate-fade-up" style="animation-delay: 360ms">
            <img :src="qrCode" alt="QR code that opens the FyndRx download page on your phone" class="h-auto w-36 shrink-0 motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-out-quart hover:scale-105" />
            <div>
              <p class="text-lg font-extrabold text-gray-900 dark:text-white">On a computer?</p>
              <p class="text-sm text-gray-600 dark:text-gray-300">Grab the app in three moves.</p>
              <ol class="mt-3 space-y-2">
                <li v-for="(t, i) in ['Open your phone camera', 'Point it at the code', 'Tap the link that pops up']" :key="t" class="flex items-center gap-2.5 text-sm font-medium text-gray-800 dark:text-gray-100">
                  <span class="flex items-center justify-center w-5 h-5 text-[11px] font-bold text-white rounded-full bg-accent-500 shrink-0">{{ i + 1 }}</span>{{ t }}
                </li>
              </ol>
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

              <!-- screen header: same structure on every scene -->
              <div class="flex items-end justify-between px-4 pt-3 pb-2">
                <div>
                  <p class="text-sm font-extrabold text-slate-900 dark:text-white">{{ screenMeta[active].title }}</p>
                  <p class="text-[10px] font-medium text-slate-500 dark:text-slate-400">{{ screenMeta[active].sub }}</p>
                </div>
                <span class="text-[10px] font-bold text-brand-600 dark:text-brand-300">{{ active + 1 }}/{{ features.length }}</span>
              </div>

              <!-- screens -->
              <div class="relative flex-1">
                <Transition name="screen" mode="out-in">
                  <!-- 1 · compare -->
                  <div v-if="active === 0" key="compare" class="absolute inset-0 px-4 space-y-3">
                    <div class="flex items-center gap-2 px-3 py-2 bg-white shadow-sm rounded-xl dark:bg-slate-800">
                      <svg class="w-3.5 h-3.5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M21 21l-4.35-4.35M11 19a8 8 0 100-16 8 8 0 000 16z" /></svg>
                      <span class="text-xs font-semibold text-slate-700 dark:text-slate-100">Paracetamol 500mg</span>
                    </div>
                    <div class="flex gap-1.5">
                      <span v-for="(c, i) in ['Nearest', 'Cheapest', 'Open now']" :key="c" class="px-2.5 py-1 text-[10px] font-bold rounded-full" :class="i === 1 ? 'bg-brand-500 text-white' : 'bg-white text-slate-500 dark:bg-slate-800 dark:text-slate-300'">{{ c }}</span>
                    </div>
                    <div v-for="(row, i) in [{ n: 'Healthline Pharmacy', p: '12.00', d: '0.8 km', best: true }, { n: 'CityMed', p: '14.50', d: '1.6 km' }, { n: 'Wellcare', p: '15.00', d: '2.4 km' }]" :key="i"
                      class="rise flex items-center gap-3 p-3 bg-white shadow-sm rounded-2xl dark:bg-slate-800"
                      :class="row.best ? 'ring-2 ring-brand-500' : ''" :style="{ '--i': i }">
                      <div class="flex items-center justify-center text-xs font-bold w-9 h-9 rounded-xl bg-brand-50 text-brand-600">Rx</div>
                      <div class="flex-1 min-w-0">
                        <p class="text-xs font-semibold truncate text-slate-800 dark:text-white">{{ row.n }}</p>
                        <p class="text-[10px] text-slate-500">{{ row.d }} · Open<span v-if="row.best" class="ml-1 font-bold text-accent-600">· Best price</span></p>
                      </div>
                      <p class="text-sm font-extrabold text-brand-600 dark:text-brand-300">₵{{ row.p }}</p>
                    </div>
                    <div class="absolute px-4 bottom-3 inset-x-0"><div class="py-2.5 text-xs font-bold text-center text-white rounded-xl bg-accent-500 shadow-glow-accent">Order from Healthline · ₵12.00</div></div>
                  </div>

                  <!-- 2 · prescription -->
                  <div v-else-if="active === 1" key="rx" class="absolute inset-0 px-4">
                    <div class="flex items-center gap-1.5 mb-3">
                      <template v-for="(st, i) in ['Snap', 'Quotes', 'Pick']" :key="st">
                        <span class="flex items-center gap-1 text-[10px] font-bold" :class="i < 2 ? 'text-brand-600 dark:text-brand-300' : 'text-slate-400'">
                          <span class="flex items-center justify-center w-4 h-4 rounded-full text-[9px]" :class="i < 2 ? 'bg-brand-500 text-white' : 'bg-slate-200 dark:bg-slate-700'">{{ i + 1 }}</span>{{ st }}
                        </span>
                        <span v-if="i < 2" class="flex-1 h-px bg-slate-300 dark:bg-slate-600"></span>
                      </template>
                    </div>
                    <div class="relative w-32 mx-auto bg-white shadow-card h-36 rounded-2xl dark:bg-slate-800">
                      <div class="absolute space-y-2 inset-3">
                        <div class="w-1/2 h-2 rounded bg-slate-200 dark:bg-slate-600"></div>
                        <div class="h-2 rounded bg-slate-200 dark:bg-slate-600"></div>
                        <div class="w-5/6 h-2 rounded bg-slate-200 dark:bg-slate-600"></div>
                        <div class="h-2 rounded bg-slate-200 dark:bg-slate-600"></div>
                        <div class="w-2/3 h-2 rounded bg-slate-200 dark:bg-slate-600"></div>
                      </div>
                      <span class="scan-line" aria-hidden="true"></span>
                      <span class="absolute w-4 h-4 border-t-4 border-l-4 rounded-tl-lg top-1 left-1 border-accent-500"></span>
                      <span class="absolute w-4 h-4 border-t-4 border-r-4 rounded-tr-lg top-1 right-1 border-accent-500"></span>
                      <span class="absolute w-4 h-4 border-b-4 border-l-4 rounded-bl-lg bottom-1 left-1 border-accent-500"></span>
                      <span class="absolute w-4 h-4 border-b-4 border-r-4 rounded-br-lg bottom-1 right-1 border-accent-500"></span>
                    </div>
                    <p class="mt-4 mb-2 text-[10px] font-bold tracking-wide text-slate-500">QUOTES ARRIVING</p>
                    <div class="space-y-2">
                      <div v-for="(q, i) in [{ n: 'Healthline Pharmacy', p: '₵ 38.00' }, { n: 'CityMed', p: '₵ 41.50' }, { n: 'Wellcare', p: '₵ 43.00' }]" :key="q.n"
                        class="rise flex items-center justify-between px-3 py-2 bg-white shadow-sm rounded-xl dark:bg-slate-800" :style="{ '--i': i + 2 }">
                        <span class="text-[11px] font-semibold text-slate-700 dark:text-slate-100">{{ q.n }}</span>
                        <span class="text-[11px] font-extrabold text-brand-600 dark:text-brand-300">{{ q.p }}</span>
                      </div>
                    </div>
                    <div class="absolute px-4 bottom-3 inset-x-0"><div class="py-2.5 text-xs font-bold text-center text-white rounded-xl bg-accent-500 shadow-glow-accent">Choose a quote</div></div>
                  </div>

                  <!-- 3 · doctor -->
                  <div v-else-if="active === 2" key="doctor" class="absolute inset-0 flex flex-col justify-end gap-2 px-4 pb-3">
                    <div class="flex items-center gap-2 pb-2 mb-auto">
                      <span class="relative flex items-center justify-center w-9 h-9 text-xs font-bold text-white rounded-full bg-brand-500">AM<span class="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 border-2 border-slate-50 rounded-full dark:border-slate-900"></span></span>
                      <div><p class="text-xs font-bold text-slate-800 dark:text-white">Dr. Ama Mensah</p><p class="text-[10px] text-slate-500">General practitioner</p></div>
                    </div>
                    <div class="rise max-w-[80%] px-3 py-2 text-xs rounded-2xl rounded-bl-md bg-white shadow-sm text-slate-700 dark:bg-slate-800 dark:text-slate-100" :style="{ '--i': 0 }">Hello, how can I help today?</div>
                    <div class="rise max-w-[80%] px-3 py-2 ml-auto text-xs text-white rounded-2xl rounded-br-md bg-brand-500" :style="{ '--i': 1 }">I’ve had a headache since morning.</div>
                    <div class="rise flex items-center gap-2.5 p-2.5 bg-white shadow-sm rounded-2xl ring-1 ring-accent-500/40 dark:bg-slate-800" :style="{ '--i': 2 }">
                      <span class="flex items-center justify-center text-[11px] font-extrabold text-white w-9 h-9 rounded-xl bg-accent-500">Rx</span>
                      <div class="flex-1"><p class="text-[11px] font-bold text-slate-800 dark:text-white">Prescription ready</p><p class="text-[10px] text-slate-500">2 items · tap to order</p></div>
                      <span class="px-2 py-1 text-[10px] font-bold text-white rounded-full bg-brand-500">Order</span>
                    </div>
                    <div class="flex items-center gap-1 px-3 py-2 bg-white shadow-sm w-fit rounded-2xl dark:bg-slate-800" aria-hidden="true">
                      <span class="dot"></span><span class="dot" style="animation-delay: 150ms"></span><span class="dot" style="animation-delay: 300ms"></span>
                    </div>
                  </div>

                  <!-- 4 · live delivery tracking -->
                  <div v-else key="track" class="absolute inset-0 flex flex-col">
                    <!-- map -->
                    <div class="relative flex-1 mx-3 overflow-hidden rounded-2xl bg-slate-200 dark:bg-slate-700">
<svg class="absolute inset-0 w-full h-full" viewBox="0 0 200 240" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
                        <defs>
                          <!-- delivery rider: badge + scooter with a rear box -->
                          <g id="fx-rider">
                            <circle r="14" fill="#fff" opacity="0.95" />
                            <circle r="11" fill="#0f172a" />
                            <g transform="translate(0.4 0.8)" fill="none" stroke="#fff" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
                              <circle cx="-5" cy="4" r="2.1" /><circle cx="5" cy="4" r="2.1" />
                              <path d="M-5 4 H-0.8 L0.8 0.8 H3.6" />
                              <path d="M5 4 L3.6 -3.4 M2.4 -3.6 H5.2" />
                              <path d="M-3.6 0.6 H0" stroke-width="1.9" />
                              <rect x="-8" y="-5" width="6" height="4.6" rx="1" fill="#FE9615" stroke="none" />
                              <path d="M-8 -3.2 H-2" stroke="#fff" stroke-width="0.8" opacity="0.75" />
                            </g>
                          </g>
                        </defs>
                        <!-- city blocks (the gaps are the streets) -->
                        <g class="fill-white dark:fill-slate-600"><rect x="-10" y="-10" width="28" height="34" rx="5" /><rect x="30" y="-10" width="48" height="34" rx="5" /><rect x="90" y="-10" width="48" height="34" rx="5" /><rect x="150" y="-10" width="60" height="34" rx="5" /><rect x="-10" y="36" width="28" height="48" rx="5" /><rect x="30" y="36" width="48" height="48" rx="5" /><rect x="90" y="36" width="48" height="48" rx="5" /><rect x="150" y="36" width="60" height="48" rx="5" /><rect x="-10" y="96" width="28" height="48" rx="5" /><rect x="30" y="96" width="48" height="48" rx="5" /><rect x="150" y="96" width="60" height="48" rx="5" /><rect x="-10" y="156" width="28" height="48" rx="5" /><rect x="30" y="156" width="48" height="48" rx="5" /><rect x="90" y="156" width="48" height="48" rx="5" /><rect x="150" y="156" width="60" height="48" rx="5" /><rect x="-10" y="216" width="28" height="34" rx="5" /><rect x="30" y="216" width="48" height="34" rx="5" /><rect x="90" y="216" width="48" height="34" rx="5" /><rect x="150" y="216" width="60" height="34" rx="5" /></g>
                        <rect x="90" y="96" width="48" height="48" rx="5" class="fill-emerald-200 dark:fill-emerald-900/60" />
                        <circle cx="106" cy="112" r="4" class="fill-emerald-400/60 dark:fill-emerald-700/70" /><circle cx="124" cy="126" r="5" class="fill-emerald-400/60 dark:fill-emerald-700/70" />
                        <!-- route follows the streets: faint full path, solid travelled part -->
                        <path :d="routePath" fill="none" class="stroke-brand-500/35" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="1 9" />
                        <path ref="routeEl" :d="routePath" pathLength="1" fill="none" class="route-done stroke-brand-500" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" />
                        <!-- pharmacy -->
                        <g transform="translate(24 206)">
                          <circle r="15" class="fill-brand-500/20" /><circle r="10" class="fill-brand-500" stroke="#fff" stroke-width="2.4" />
                          <path d="M-1.4 -5 h2.8 v3.6 h3.6 v2.8 h-3.6 v3.6 h-2.8 v-3.6 h-3.6 v-2.8 h3.6 z" fill="#fff" />
                        </g>
                        <!-- home -->
                        <g transform="translate(176 30)">
                          <circle r="15" class="fill-accent-500/25" /><circle r="10" class="fill-accent-500" stroke="#fff" stroke-width="2.4" />
                          <path d="M-5 0 L0 -4.8 L5 0 V4.6 H1.6 V1.4 H-1.6 V4.6 H-5 Z" fill="#fff" stroke="#fff" stroke-width="0.8" stroke-linejoin="round" />
                        </g>
                        <!-- rider -->
                        <g v-if="!prefersReduced">
                          <g>
                            <use href="#fx-rider" />
                            <animateMotion dur="5.5s" fill="freeze" calcMode="spline" keyTimes="0;1" keyPoints="0;0.62" keySplines="0.45 0 0.2 1" :path="routePath" />
                          </g>
                        </g>
                        <use v-else href="#fx-rider" :x="riderRest.x" :y="riderRest.y" />
                      </svg>
                      <!-- ETA chip -->
                      <div class="absolute flex items-center gap-2 px-2.5 py-1.5 bg-white rounded-full shadow-card top-2 left-2 dark:bg-slate-800">
                        <span class="relative flex w-2 h-2"><span class="absolute inline-flex w-full h-full rounded-full motion-safe:animate-pulse-ring bg-accent-500"></span><span class="relative inline-flex w-2 h-2 rounded-full bg-accent-500"></span></span>
                        <span class="text-[10px] font-extrabold text-slate-800 dark:text-white">12 min away</span>
                      </div>
                    </div>

                    <!-- bottom sheet -->
                    <div class="p-3 mx-3 mt-2 mb-2 bg-white shadow-card rounded-2xl dark:bg-slate-800">
                      <div class="flex items-center gap-2.5">
                        <span class="flex items-center justify-center text-[11px] font-bold text-white rounded-full w-8 h-8 bg-slate-800 dark:bg-slate-600">KA</span>
                        <div class="flex-1 min-w-0">
                          <p class="text-[11px] font-bold truncate text-slate-800 dark:text-white">Kwame is on his way</p>
                          <p class="text-[10px] text-slate-500">Motorbike · GR 2481-24</p>
                        </div>
                        <span class="flex items-center justify-center w-8 h-8 text-white rounded-full bg-brand-500" aria-hidden="true">
                          <svg class="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24"><path d="M6.6 10.8a15 15 0 006.6 6.6l2.2-2.2a1 1 0 011-.25 11.4 11.4 0 003.6.57 1 1 0 011 1V20a1 1 0 01-1 1A17 17 0 013 4a1 1 0 011-1h3.5a1 1 0 011 1c0 1.25.2 2.45.57 3.57a1 1 0 01-.25 1z" /></svg>
                        </span>
                      </div>
                      <!-- stepper -->
                      <ol class="relative flex justify-between mt-3.5">
                        <span class="absolute h-0.5 left-3 right-3 top-[7px] bg-slate-200 dark:bg-slate-600" aria-hidden="true"></span>
                        <span class="absolute h-0.5 left-3 top-[7px] bg-brand-500" style="width: 50%" aria-hidden="true"></span>
                        <li v-for="(st, i) in ['Confirmed', 'Packed', 'On the way', 'Delivered']" :key="st" class="relative flex flex-col items-center w-14">
                          <span class="flex items-center justify-center w-4 h-4 rounded-full" :class="i < 2 ? 'bg-brand-500' : i === 2 ? 'bg-accent-500 ring-4 ring-accent-500/25' : 'bg-slate-200 dark:bg-slate-600'">
                            <svg v-if="i < 2" class="w-2.5 h-2.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="4" d="M5 13l4 4L19 7" /></svg>
                          </span>
                          <span class="mt-1 text-[8.5px] font-bold leading-tight text-center" :class="i === 2 ? 'text-accent-600' : i < 2 ? 'text-slate-700 dark:text-slate-200' : 'text-slate-400'">{{ st }}</span>
                        </li>
                      </ol>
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

/* items settle into place when a scene appears */
.rise {
  animation: rise 0.5s cubic-bezier(0.16, 1, 0.3, 1) backwards;
  animation-delay: calc(var(--i, 0) * 110ms + 120ms);
}
@keyframes rise {
  from { opacity: 0; transform: translateY(10px); }
}

/* travelled part of the route fills in as the rider moves (62% of the way) */
.route-done {
  stroke-dasharray: 1;
  stroke-dashoffset: 0.38;
  animation: travelled 5.5s cubic-bezier(0.45, 0, 0.2, 1) both;
}
@keyframes travelled {
  from { stroke-dashoffset: 1; }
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
  .scan-line, .dot, .rise, .route-done { animation: none; }
  .scan-line { top: 50%; }
  .step { opacity: 1; transform: none; }
  .screen-enter-active, .screen-leave-active { transition: none; }
}
</style>
