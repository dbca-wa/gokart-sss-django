import {
  initTour,
  startTour,
  isTourReady,
  TOUR_VERSION,
} from '@/services/tour';

export function useTour({ settings, exporter, state }) {
  const takeTour = () => {
    if (!isTourReady()) {
      initTour({ settings, exporter, state });
    }

    settings.tourVersion = TOUR_VERSION;
    exporter.saveState();

    state.touring = true;

    try {
      startTour();
    } catch (error) {
      state.touring = false;
      throw error;
    }
  };

  return {
    takeTour,
  };
}
