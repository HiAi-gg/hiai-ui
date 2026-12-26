export { default as InteractiveMap, type MapRadiusRing } from './InteractiveMap.svelte';
export { WORLD_FEATURES, type WorldFeature } from './world-data.js';
export {
	EARTH_RADIUS_KM,
	getMapScale,
	projectPoint,
	unprojectPoint,
	ringToSvgPath,
	lineToSvgPath,
	generateGraticule,
	geodesicDistanceKm,
	geodesicLine,
	densifyRoute,
	routeDistanceKm,
	geoCircle,
	formatCoords,
	type LonLat,
	type MapProjection,
	type MapMarker,
	type MapRoute,
	type ProjectionConfig,
} from './projections.js';
