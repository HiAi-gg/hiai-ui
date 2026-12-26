/**
 * @hiai-gg/hiai-ui/map — Zero-dependency Cartographic Projections & Geodesic Math
 * Supports Equal Earth (Šavrič et al. 2018), Mercator, and 3D Orthographic Globe.
 */

export type LonLat = readonly [number, number];
export type MapProjection = 'equalEarth' | 'orthographic' | 'mercator';

export interface MapMarker {
	id: string;
	name: string;
	lon: number;
	lat: number;
	subtitle?: string;
	kind?: string;
	color?: string;
	badge?: string;
	href?: string;
}

export interface MapRoute {
	id: string;
	name: string;
	coordinates: ReadonlyArray<LonLat>;
	color?: string;
	dashed?: boolean;
}

export interface ProjectionConfig {
	projection: MapProjection;
	width: number;
	height: number;
	zoom: number;
	/** Flat map center `[lon, lat]` OR globe target center `[lon, lat]`. */
	center: readonly [number, number];
}

export const EARTH_RADIUS_KM = 6371.0088;

// Equal Earth constants (Šavrič et al., 2018)
const EE_A1 = 1.340264;
const EE_A2 = -0.081106;
const EE_A3 = 0.000893;
const EE_A4 = 0.003796;
const EE_M = Math.sqrt(3) / 2;

function toRad(deg: number): number {
	return (deg * Math.PI) / 180;
}

function toDeg(rad: number): number {
	return (rad * 180) / Math.PI;
}

function normLon(lon: number): number {
	let l = lon;
	while (l > 180) l -= 360;
	while (l < -180) l += 360;
	return l;
}

export function getMapScale(cfg: ProjectionConfig): number {
	const base = Math.min(cfg.width, cfg.height * 1.9);
	if (cfg.projection === 'orthographic') {
		return (Math.min(cfg.width, cfg.height) * 0.43) * cfg.zoom;
	}
	if (cfg.projection === 'mercator') {
		return (base * 0.165) * cfg.zoom;
	}
	// Equal Earth max x is ~2.72, height ~1.31
	return Math.min(cfg.width / 5.55, cfg.height / 2.75) * cfg.zoom;
}

/**
 * Project `[lon, lat]` (degrees) to SVG `[x, y]`. Returns `null` when clipped
 * behind the far hemisphere in `orthographic` mode.
 */
export function projectPoint(lon: number, lat: number, cfg: ProjectionConfig): [number, number] | null {
	const scale = getMapScale(cfg);
	const cx = cfg.width / 2;
	const cy = cfg.height / 2;

	if (cfg.projection === 'orthographic') {
		const lam = toRad(lon);
		const phi = toRad(Math.max(-90, Math.min(90, lat)));
		const lam0 = toRad(cfg.center[0]);
		const phi0 = toRad(Math.max(-89.9, Math.min(89.9, cfg.center[1])));
		const dLam = lam - lam0;
		const cosc = Math.sin(phi0) * Math.sin(phi) + Math.cos(phi0) * Math.cos(phi) * Math.cos(dLam);
		if (cosc < -0.001) return null;
		const x = Math.cos(phi) * Math.sin(dLam);
		const y = Math.cos(phi0) * Math.sin(phi) - Math.sin(phi0) * Math.cos(phi) * Math.cos(dLam);
		return [cx + x * scale, cy - y * scale];
	}

	const dLon = toRad(normLon(lon - cfg.center[0]));
	if (cfg.projection === 'mercator') {
		const clampedLat = Math.max(-82, Math.min(82, lat));
		const phi = toRad(clampedLat);
		const phi0 = toRad(Math.max(-65, Math.min(65, cfg.center[1])));
		const yRaw = Math.log(Math.tan(Math.PI / 4 + phi / 2));
		const y0 = Math.log(Math.tan(Math.PI / 4 + phi0 / 2));
		return [cx + dLon * scale, cy - (yRaw - y0) * scale];
	}

	// Equal Earth
	const phi = toRad(Math.max(-90, Math.min(90, lat)));
	const theta = Math.asin(EE_M * Math.sin(phi));
	const t2 = theta * theta;
	const t6 = t2 * t2 * t2;
	const x = (dLon * Math.cos(theta)) / (EE_M * (EE_A1 + 3 * EE_A2 * t2 + t6 * (7 * EE_A3 + 9 * EE_A4 * t2)));
	const y = theta * (EE_A1 + EE_A2 * t2 + t6 * (EE_A3 + EE_A4 * t2));

	const phi0 = toRad(Math.max(-65, Math.min(65, cfg.center[1])));
	const theta0 = Math.asin(EE_M * Math.sin(phi0));
	const t02 = theta0 * theta0;
	const t06 = t02 * t02 * t02;
	const y0 = theta0 * (EE_A1 + EE_A2 * t02 + t06 * (EE_A3 + EE_A4 * t02));

	return [cx + x * scale, cy - (y - y0) * scale];
}

/** Inverse projection `[x, y]` → `[lon, lat]` (degrees), or `null` if outside globe/bounds. */
export function unprojectPoint(x: number, y: number, cfg: ProjectionConfig): [number, number] | null {
	const scale = getMapScale(cfg);
	if (scale <= 0) return null;
	const nx = (x - cfg.width / 2) / scale;
	const ny = (cfg.height / 2 - y) / scale;

	if (cfg.projection === 'orthographic') {
		const rho = Math.hypot(nx, ny);
		if (rho > 1) return null;
		const lam0 = toRad(cfg.center[0]);
		const phi0 = toRad(Math.max(-89.9, Math.min(89.9, cfg.center[1])));
		if (rho < 1e-6) return [normLon(cfg.center[0]), cfg.center[1]];
		const c = Math.asin(Math.min(1, rho));
		const sinC = Math.sin(c);
		const cosC = Math.cos(c);
		const phi = Math.asin(Math.max(-1, Math.min(1, cosC * Math.sin(phi0) + (ny * sinC * Math.cos(phi0)) / rho)));
		const lam = lam0 + Math.atan2(nx * sinC, rho * Math.cos(phi0) * cosC - ny * Math.sin(phi0) * sinC);
		return [normLon(toDeg(lam)), toDeg(phi)];
	}

	if (cfg.projection === 'mercator') {
		const phi0 = toRad(Math.max(-65, Math.min(65, cfg.center[1])));
		const y0 = Math.log(Math.tan(Math.PI / 4 + phi0 / 2));
		const lon = normLon(cfg.center[0] + toDeg(nx));
		const lat = toDeg(2 * Math.atan(Math.exp(ny + y0)) - Math.PI / 2);
		if (lat < -85 || lat > 85) return null;
		return [lon, lat];
	}

	// Equal Earth inverse via Newton-Raphson on theta
	const phi0 = toRad(Math.max(-65, Math.min(65, cfg.center[1])));
	const theta0 = Math.asin(EE_M * Math.sin(phi0));
	const t02 = theta0 * theta0;
	const t06 = t02 * t02 * t02;
	const y0 = theta0 * (EE_A1 + EE_A2 * t02 + t06 * (EE_A3 + EE_A4 * t02));
	const targetY = ny + y0;

	let theta = targetY / EE_A1;
	for (let i = 0; i < 8; i++) {
		const t2 = theta * theta;
		const t6 = t2 * t2 * t2;
		const fy = theta * (EE_A1 + EE_A2 * t2 + t6 * (EE_A3 + EE_A4 * t2)) - targetY;
		const dfy = EE_A1 + 3 * EE_A2 * t2 + t6 * (7 * EE_A3 + 9 * EE_A4 * t2);
		theta -= fy / dfy;
	}
	const sinPhi = Math.sin(theta) / EE_M;
	if (Math.abs(sinPhi) > 1.02) return null;
	const phi = Math.asin(Math.max(-1, Math.min(1, sinPhi)));
	const t2 = theta * theta;
	const t6 = t2 * t2 * t2;
	const denom = Math.cos(theta);
	if (Math.abs(denom) < 1e-4) return null;
	const lam = (nx * EE_M * (EE_A1 + 3 * EE_A2 * t2 + t6 * (7 * EE_A3 + 9 * EE_A4 * t2))) / denom;
	if (Math.abs(toDeg(lam)) > 180) return null;
	return [normLon(cfg.center[0] + toDeg(lam)), toDeg(phi)];
}

/** Converts a closed polygon ring into an SVG `d` string, splitting antimeridian jumps & globe horizon. */
export function ringToSvgPath(ring: ReadonlyArray<LonLat>, cfg: ProjectionConfig): string {
	let d = '';
	let open = false;
	let prevX = 0;
	let prevY = 0;
	const jumpLimit = cfg.projection === 'orthographic' ? getMapScale(cfg) * 0.9 : cfg.width * 0.45;

	for (let i = 0; i < ring.length; i++) {
		const pt = projectPoint(ring[i][0], ring[i][1], cfg);
		if (!pt) {
			open = false;
			continue;
		}
		const [x, y] = pt;
		if (!open || Math.hypot(x - prevX, y - prevY) > jumpLimit) {
			d += `M${x.toFixed(1)},${y.toFixed(1)}`;
			open = true;
		} else {
			d += `L${x.toFixed(1)},${y.toFixed(1)}`;
		}
		prevX = x;
		prevY = y;
	}
	return d ? `${d}Z` : '';
}

/** Converts an open polyline (route or graticule line) into an SVG `d` string. */
export function lineToSvgPath(coords: ReadonlyArray<LonLat>, cfg: ProjectionConfig): string {
	let d = '';
	let open = false;
	let prevX = 0;
	let prevY = 0;
	const jumpLimit = cfg.projection === 'orthographic' ? getMapScale(cfg) * 0.9 : cfg.width * 0.45;

	for (let i = 0; i < coords.length; i++) {
		const pt = projectPoint(coords[i][0], coords[i][1], cfg);
		if (!pt) {
			open = false;
			continue;
		}
		const [x, y] = pt;
		if (!open || Math.hypot(x - prevX, y - prevY) > jumpLimit) {
			d += `M${x.toFixed(1)},${y.toFixed(1)}`;
			open = true;
		} else {
			d += `L${x.toFixed(1)},${y.toFixed(1)}`;
		}
		prevX = x;
		prevY = y;
	}
	return d;
}

export function generateGraticule(stepDeg = 30): LonLat[][] {
	const lines: LonLat[][] = [];
	for (let lat = -60; lat <= 60; lat += stepDeg) {
		const line: LonLat[] = [];
		for (let lon = -180; lon <= 180; lon += 6) line.push([lon, lat]);
		lines.push(line);
	}
	for (let lon = -180; lon < 180; lon += stepDeg) {
		const line: LonLat[] = [];
		for (let lat = -84; lat <= 84; lat += 6) line.push([lon, lat]);
		lines.push(line);
	}
	return lines;
}

function angularDistanceRad(a: LonLat, b: LonLat): number {
	const lat1 = toRad(a[1]);
	const lon1 = toRad(a[0]);
	const lat2 = toRad(b[1]);
	const lon2 = toRad(b[0]);
	const s1 = Math.sin((lat2 - lat1) / 2);
	const s2 = Math.sin((lon2 - lon1) / 2);
	return 2 * Math.asin(Math.min(1, Math.max(0, Math.sqrt(s1 * s1 + Math.cos(lat1) * Math.cos(lat2) * s2 * s2))));
}

export function geodesicDistanceKm(a: LonLat, b: LonLat): number {
	return angularDistanceRad(a, b) * EARTH_RADIUS_KM;
}

export function geodesicLine(a: LonLat, b: LonLat, steps = 28): LonLat[] {
	const lat1 = toRad(a[1]);
	const lon1 = toRad(a[0]);
	const lat2 = toRad(b[1]);
	const lon2 = toRad(b[0]);
	const d = angularDistanceRad(a, b);
	if (d < 1e-9) return [a, b];
	const sinD = Math.sin(d);
	const out: LonLat[] = [];
	for (let i = 0; i <= steps; i++) {
		const f = i / steps;
		const A = Math.sin((1 - f) * d) / sinD;
		const B = Math.sin(f * d) / sinD;
		const x = A * Math.cos(lat1) * Math.cos(lon1) + B * Math.cos(lat2) * Math.cos(lon2);
		const y = A * Math.cos(lat1) * Math.sin(lon1) + B * Math.cos(lat2) * Math.sin(lon2);
		const z = A * Math.sin(lat1) + B * Math.sin(lat2);
		out.push([toDeg(Math.atan2(y, x)), toDeg(Math.atan2(z, Math.sqrt(x * x + y * y)))]);
	}
	return out;
}

export function densifyRoute(coords: ReadonlyArray<LonLat>, stepsPerLeg = 24): LonLat[] {
	if (coords.length < 2) return [...coords];
	const out: LonLat[] = [];
	for (let i = 0; i < coords.length - 1; i++) {
		const seg = geodesicLine(coords[i], coords[i + 1], stepsPerLeg);
		if (i > 0) seg.shift();
		out.push(...seg);
	}
	return out;
}

export function routeDistanceKm(coords: ReadonlyArray<LonLat>): number {
	let total = 0;
	for (let i = 0; i < coords.length - 1; i++) {
		total += geodesicDistanceKm(coords[i], coords[i + 1]);
	}
	return total;
}

export function geoCircle(center: LonLat, radiusDeg: number, steps = 36): LonLat[] {
	const [lon, lat] = center;
	const cosLat = Math.max(0.2, Math.cos(toRad(lat)));
	const out: LonLat[] = [];
	for (let i = 0; i <= steps; i++) {
		const a = (i / steps) * Math.PI * 2;
		out.push([lon + (radiusDeg * Math.cos(a)) / cosLat, Math.max(-88, Math.min(88, lat + radiusDeg * Math.sin(a)))]);
	}
	return out;
}

export function formatCoords(lon: number, lat: number, decimals = 2): string {
	return `${Math.abs(lat).toFixed(decimals)}° ${lat >= 0 ? 'N' : 'S'}, ${Math.abs(lon).toFixed(decimals)}° ${lon >= 0 ? 'E' : 'W'}`;
}
