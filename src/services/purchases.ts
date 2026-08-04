import { create } from 'zustand';
import Purchases, { CustomerInfo, PurchasesOffering } from 'react-native-purchases';
import { Platform } from 'react-native';
import { brandConfig } from '../theme/brand.config';

// Entitlement identifier — must match what you configure in the
// RevenueCat dashboard (Entitlements tab), e.g. "premium"
const ENTITLEMENT_ID = 'premium';

type EntitlementState = {
  isPro: boolean;
  loading: boolean;
  offering: PurchasesOffering | null;
  setFromCustomerInfo: (info: CustomerInfo) => void;
  setOffering: (offering: PurchasesOffering | null) => void;
  setLoading: (v: boolean) => void;
};

export const useEntitlementStore = create<EntitlementState>((set) => ({
  isPro: false,
  loading: true,
  offering: null,
  setFromCustomerInfo: (info) =>
    set({ isPro: typeof info.entitlements.active[ENTITLEMENT_ID] !== 'undefined' }),
  setOffering: (offering) => set({ offering }),
  setLoading: (v) => set({ loading: v }),
}));

/**
 * Call once at app startup (after the user is authenticated) to configure
 * RevenueCat and hydrate the current entitlement + available offering.
 */
export async function initPurchases(userId: string) {
  if (Platform.OS !== 'ios') {
    useEntitlementStore.getState().setLoading(false);
    return;
  }

  Purchases.configure({ apiKey: brandConfig.revenueCatIosApiKey, appUserID: userId });

  Purchases.addCustomerInfoUpdateListener((info) => {
    useEntitlementStore.getState().setFromCustomerInfo(info);
  });

  try {
    const info = await Purchases.getCustomerInfo();
    useEntitlementStore.getState().setFromCustomerInfo(info);

    const offerings = await Purchases.getOfferings();
    useEntitlementStore.getState().setOffering(offerings.current);
  } finally {
    useEntitlementStore.getState().setLoading(false);
  }
}

export async function purchasePackage(pkg: import('react-native-purchases').PurchasesPackage) {
  const { customerInfo } = await Purchases.purchasePackage(pkg);
  useEntitlementStore.getState().setFromCustomerInfo(customerInfo);
}

export async function restorePurchases() {
  const info = await Purchases.restorePurchases();
  useEntitlementStore.getState().setFromCustomerInfo(info);
}
