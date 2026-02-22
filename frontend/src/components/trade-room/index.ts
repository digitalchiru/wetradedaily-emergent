/**
 * Trade Room Components Index
 * Centralized exports for all Trade Room components
 */

// Core Components
export { MobileWatchlist } from './MobileWatchlist';
export { InlineWatchlist } from './InlineWatchlist';
export { AppSidebar } from './AppSidebar';
export { DemoChart } from './DemoChart';
export { TimeframeSelector } from './TimeframeSelector';
export { BiasIndicator } from './BiasIndicator';
export { ConfidenceScore } from './ConfidenceScore';

// SMC Panels
export {
  AccordionPanel,
  MarketStructurePanel,
  LiquidityZonesPanel,
  FairValueGapsPanel,
  OrderBlocksPanel,
  PremiumDiscountPanel,
  RiskModelPanel,
} from './SMCPanels';

// Legacy exports (for backwards compatibility)
export { DynamicWatchlist } from './DynamicWatchlist';
