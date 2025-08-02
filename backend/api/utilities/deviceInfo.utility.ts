import { Request } from 'express';
import * as crypto from 'crypto';

export interface DeviceInfo {
  // Network Information
  ipAddress: string;
  forwardedFor?: string;
  realIp?: string;

  // Browser/Client Information
  userAgent: string;
  browser?: {
    name?: string;
    version?: string;
    engine?: string;
  };

  // Device Information
  platform?: string;
  deviceType?: 'mobile' | 'tablet' | 'desktop' | 'unknown';
  operatingSystem?: {
    name?: string;
    version?: string;
  };

  // Screen and Display
  screenResolution?: string;
  colorDepth?: number;
  pixelRatio?: number;

  // Language and Locale
  acceptLanguage?: string;
  timezone?: string;

  // Security Information
  deviceFingerprint: string;
  connectionType?: string;

  // Request Headers (for security analysis)
  headers: {
    host?: string;
    origin?: string;
    referer?: string;
    acceptEncoding?: string;
    connection?: string;
    secFetchSite?: string;
    secFetchMode?: string;
    secFetchDest?: string;
    secChUa?: string;
    secChUaPlatform?: string;
    secChUaMobile?: string;
    secGpc?: string;
  };

  // Timestamps
  timestamp: Date;
  requestId: string;
}

export interface SecurityMetrics {
  riskScore: number; // 0-100, higher = more risky
  riskFactors: string[];
  isVpn: boolean;
  isProxy: boolean;
  isTor: boolean;
  isKnownBot: boolean;
  deviceTrustScore: number; // 0-100, higher = more trusted
}

/**
 * Extract comprehensive device information from HTTP request
 */
export function extractDeviceInfo(req: Request): DeviceInfo {
  const userAgent = req.get('User-Agent') || 'unknown';

  // Extract IP address with fallbacks
  const ipAddress = getClientIpAddress(req);

  // Parse user agent for device details
  const deviceDetails = parseUserAgent(userAgent);

  // Create device fingerprint
  const deviceFingerprint = createDeviceFingerprint(req);

  // Generate unique request ID
  const requestId = crypto.randomUUID();

  const deviceInfo: DeviceInfo = {
    // Network Information
    ipAddress,
    forwardedFor: req.get('X-Forwarded-For'),
    realIp: req.get('X-Real-IP'),

    // Browser/Client Information
    userAgent,
    browser: deviceDetails.browser,

    // Device Information
    platform: deviceDetails.platform,
    deviceType: deviceDetails.deviceType,
    operatingSystem: deviceDetails.os,

    // Language and Locale
    acceptLanguage: req.get('Accept-Language'),

    // Security Information
    deviceFingerprint,
    connectionType: req.get('Connection'),

    // Request Headers
    headers: {
      host: req.get('Host'),
      origin: req.get('Origin'),
      referer: req.get('Referer'),
      acceptEncoding: req.get('Accept-Encoding'),
      connection: req.get('Connection'),
      secFetchSite: req.get('Sec-Fetch-Site'),
      secFetchMode: req.get('Sec-Fetch-Mode'),
      secFetchDest: req.get('Sec-Fetch-Dest'),
      secChUa: req.get('Sec-CH-UA'),
      secChUaPlatform: req.get('Sec-CH-UA-Platform'),
      secChUaMobile: req.get('Sec-CH-UA-Mobile'),
      secGpc: req.get('Sec-GPC'),
    },

    // Timestamps
    timestamp: new Date(),
    requestId,
  };

  return deviceInfo;
}

/**
 * Get client IP address with multiple fallbacks
 */
function getClientIpAddress(req: Request): string {
  // Check various headers for the real IP
  const possibleIps = [
    req.get('CF-Connecting-IP'), // Cloudflare
    req.get('X-Real-IP'), // Nginx
    req.get('X-Forwarded-For')?.split(',')[0]?.trim(), // Load balancers
    req.get('X-Client-IP'), // Apache
    req.get('X-Forwarded'), // General
    req.get('X-Cluster-Client-IP'), // Cluster
    req.get('Forwarded-For'), // RFC 7239
    req.get('Forwarded')?.match(/for=([^;,\s]+)/)?.[1], // RFC 7239
    req.connection?.remoteAddress,
    req.socket?.remoteAddress,
    req.ip,
  ];

  // Return the first valid IP
  for (const ip of possibleIps) {
    if (ip && isValidIp(ip)) {
      return ip;
    }
  }

  return 'unknown';
}

/**
 * Validate IP address format
 */
function isValidIp(ip: string): boolean {
  // Remove potential port number
  const cleanIp = ip.split(':')[0];

  // IPv4 regex
  const ipv4Regex = /^(\d{1,3}\.){3}\d{1,3}$/;

  // IPv6 regex (simplified)
  const ipv6Regex = /^([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}$/;

  if (ipv4Regex.test(cleanIp)) {
    // Validate IPv4 octets
    const octets = cleanIp.split('.');
    return octets.every((octet) => {
      const num = parseInt(octet, 10);
      return num >= 0 && num <= 255;
    });
  }

  return ipv6Regex.test(cleanIp);
}

/**
 * Parse user agent string to extract device information
 */
function parseUserAgent(userAgent: string): {
  browser?: { name?: string; version?: string; engine?: string };
  platform?: string;
  deviceType?: 'mobile' | 'tablet' | 'desktop' | 'unknown';
  os?: { name?: string; version?: string };
} {
  const result: any = {};

  // Detect browser
  if (userAgent.includes('Chrome')) {
    const chromeMatch = userAgent.match(/Chrome\/([0-9.]+)/);
    result.browser = {
      name: 'Chrome',
      version: chromeMatch?.[1],
      engine: 'Blink',
    };
  } else if (userAgent.includes('Firefox')) {
    const firefoxMatch = userAgent.match(/Firefox\/([0-9.]+)/);
    result.browser = {
      name: 'Firefox',
      version: firefoxMatch?.[1],
      engine: 'Gecko',
    };
  } else if (userAgent.includes('Safari') && !userAgent.includes('Chrome')) {
    const safariMatch = userAgent.match(/Version\/([0-9.]+)/);
    result.browser = {
      name: 'Safari',
      version: safariMatch?.[1],
      engine: 'WebKit',
    };
  } else if (userAgent.includes('Edge')) {
    const edgeMatch = userAgent.match(/Edge\/([0-9.]+)/);
    result.browser = {
      name: 'Edge',
      version: edgeMatch?.[1],
      engine: 'EdgeHTML',
    };
  }

  // Detect operating system
  if (userAgent.includes('Windows NT')) {
    const windowsMatch = userAgent.match(/Windows NT ([0-9.]+)/);
    result.os = {
      name: 'Windows',
      version: windowsMatch?.[1],
    };
    result.platform = 'Windows';
  } else if (userAgent.includes('Mac OS X')) {
    const macMatch = userAgent.match(/Mac OS X ([0-9_]+)/);
    result.os = {
      name: 'macOS',
      version: macMatch?.[1]?.replace(/_/g, '.'),
    };
    result.platform = 'macOS';
  } else if (userAgent.includes('Linux')) {
    result.os = { name: 'Linux' };
    result.platform = 'Linux';
  } else if (userAgent.includes('Android')) {
    const androidMatch = userAgent.match(/Android ([0-9.]+)/);
    result.os = {
      name: 'Android',
      version: androidMatch?.[1],
    };
    result.platform = 'Android';
  } else if (
    userAgent.includes('iOS') ||
    userAgent.includes('iPhone') ||
    userAgent.includes('iPad')
  ) {
    const iosMatch = userAgent.match(/OS ([0-9_]+)/);
    result.os = {
      name: 'iOS',
      version: iosMatch?.[1]?.replace(/_/g, '.'),
    };
    result.platform = 'iOS';
  }

  // Detect device type
  if (userAgent.includes('Mobile') || userAgent.includes('iPhone')) {
    result.deviceType = 'mobile';
  } else if (userAgent.includes('Tablet') || userAgent.includes('iPad')) {
    result.deviceType = 'tablet';
  } else if (
    result.platform &&
    ['Windows', 'macOS', 'Linux'].includes(result.platform)
  ) {
    result.deviceType = 'desktop';
  } else {
    result.deviceType = 'unknown';
  }

  return result;
}

/**
 * Create a device fingerprint for tracking and security
 */
function createDeviceFingerprint(req: Request): string {
  const components = [
    req.get('User-Agent') || '',
    req.get('Accept-Language') || '',
    req.get('Accept-Encoding') || '',
    req.get('Accept') || '',
    req.get('Sec-CH-UA') || '',
    req.get('Sec-CH-UA-Platform') || '',
    req.get('Sec-CH-UA-Mobile') || '',
    getClientIpAddress(req),
  ];

  // Create hash of combined components
  const fingerprint = crypto
    .createHash('sha256')
    .update(components.join('|'))
    .digest('hex');

  return fingerprint.substring(0, 32); // Use first 32 characters
}

/**
 * Analyze device information for security risks
 */
export function analyzeSecurityRisk(deviceInfo: DeviceInfo): SecurityMetrics {
  let riskScore = 0;
  const riskFactors: string[] = [];

  // Check for suspicious user agents
  if (
    deviceInfo.userAgent.toLowerCase().includes('bot') ||
    deviceInfo.userAgent.toLowerCase().includes('crawler') ||
    deviceInfo.userAgent.toLowerCase().includes('spider')
  ) {
    riskScore += 30;
    riskFactors.push('Bot-like user agent detected');
  }

  // Check for missing or suspicious headers
  if (!deviceInfo.headers.origin && !deviceInfo.headers.referer) {
    riskScore += 20;
    riskFactors.push('Missing origin and referer headers');
  }

  // Check for proxy indicators
  if (
    deviceInfo.forwardedFor &&
    deviceInfo.forwardedFor.split(',').length > 2
  ) {
    riskScore += 15;
    riskFactors.push('Multiple proxy hops detected');
  }

  // Check for suspicious IP patterns
  if (
    deviceInfo.ipAddress.startsWith('10.') ||
    deviceInfo.ipAddress.startsWith('192.168.') ||
    deviceInfo.ipAddress.startsWith('172.')
  ) {
    riskScore += 5;
    riskFactors.push('Private IP address range');
  }

  // Check for Tor indicators (simplified)
  if (
    deviceInfo.userAgent.includes('Tor') ||
    deviceInfo.headers.secGpc === '1'
  ) {
    riskScore += 25;
    riskFactors.push('Potential Tor usage detected');
  }

  // Calculate device trust score (inverse of risk)
  const deviceTrustScore = Math.max(0, 100 - riskScore);

  return {
    riskScore: Math.min(100, riskScore),
    riskFactors,
    isVpn: riskFactors.some((factor) => factor.includes('proxy')),
    isProxy: riskFactors.some((factor) => factor.includes('proxy')),
    isTor: riskFactors.some((factor) => factor.includes('Tor')),
    isKnownBot: riskFactors.some((factor) => factor.includes('Bot')),
    deviceTrustScore,
  };
}

/**
 * Format device info for logging
 */
export function formatDeviceInfoForLogging(deviceInfo: DeviceInfo): object {
  return {
    requestId: deviceInfo.requestId,
    ipAddress: deviceInfo.ipAddress,
    userAgent: deviceInfo.userAgent,
    browser: deviceInfo.browser?.name,
    browserVersion: deviceInfo.browser?.version,
    platform: deviceInfo.platform,
    deviceType: deviceInfo.deviceType,
    os: deviceInfo.operatingSystem?.name,
    osVersion: deviceInfo.operatingSystem?.version,
    deviceFingerprint: deviceInfo.deviceFingerprint,
    origin: deviceInfo.headers.origin,
    referer: deviceInfo.headers.referer,
    timestamp: deviceInfo.timestamp,
  };
}

/**
 * Get device summary for API responses
 */
export function getDeviceSummary(deviceInfo: DeviceInfo): object {
  return {
    deviceType: deviceInfo.deviceType,
    platform: deviceInfo.platform,
    browser: deviceInfo.browser?.name,
    location: 'Unknown', // Could be enhanced with IP geolocation
    lastSeen: deviceInfo.timestamp,
    fingerprint: deviceInfo.deviceFingerprint.substring(0, 8) + '...', // Partial fingerprint for privacy
  };
}
