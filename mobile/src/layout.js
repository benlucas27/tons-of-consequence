import { useWindowDimensions } from 'react-native';

// Driven by the window, not the device, so iPad Split View and Stage Manager get the right layout too.
// iPhone is locked to portrait, so it is always narrow.
export const WIDE = 700;   // iPad: navigation moves into the header, as on the website
export const SPLIT = 1000; // iPad landscape: rankings and the innings side by side

export function useLayout() {
  const { width } = useWindowDimensions();
  return { width, wide: width >= WIDE, split: width >= SPLIT };
}
