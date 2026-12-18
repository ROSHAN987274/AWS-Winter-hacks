export const locationService = {
  getMapConfig() {
    return {
      mapName: import.meta.env.VITE_MAP_NAME || '',
      region: import.meta.env.VITE_AWS_REGION || '',
      apiKey: import.meta.env.VITE_MAP_API_KEY || '',
    };
  },

  hasLiveMapConfig() {
    const { mapName, region, apiKey } = this.getMapConfig();
    return Boolean(mapName && region && apiKey);
  },

  buildMapStyleUrl() {
    const { mapName, region, apiKey } = this.getMapConfig();
    if (!mapName || !region || !apiKey) return null;
    return `https://maps.geo.${encodeURIComponent(region)}.amazonaws.com/maps/v0/maps/${encodeURIComponent(mapName)}/style-descriptor?key=${encodeURIComponent(apiKey)}`;
  },
};
