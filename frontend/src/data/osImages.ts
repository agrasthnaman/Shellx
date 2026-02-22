import { OSImage } from '../types';

export const OS_CATEGORIES = {
  popular: 'Popular',
  lightweight: 'Lightweight',
  enterprise: 'Enterprise',
  development: 'Development',
  security: 'Security',
  specialized: 'Specialized',
};

export interface OSImageExtended extends OSImage {
  category: keyof typeof OS_CATEGORIES;
  icon: string;
  size: string;
  tags: string[];
  version: string;
}

export const ALL_OS_IMAGES: Record<string, OSImageExtended> = {
  // POPULAR LINUX DISTRIBUTIONS
  'ubuntu-22.04': {
    Name: 'Ubuntu 22.04 LTS',
    Image: 'ubuntu:22.04',
    Shell: '/bin/bash',
    Description: 'Long-term support, production-ready',
    category: 'popular',
    icon: '🐧',
    size: '77 MB',
    tags: ['LTS', 'Popular', 'Beginner-friendly'],
    version: '22.04',
  },
  'ubuntu-24.04': {
    Name: 'Ubuntu 24.04 LTS',
    Image: 'ubuntu:24.04',
    Shell: '/bin/bash',
    Description: 'Latest LTS with modern features',
    category: 'popular',
    icon: '🐧',
    size: '80 MB',
    tags: ['LTS', 'Latest', 'Modern'],
    version: '24.04',
  },
  'ubuntu-20.04': {
    Name: 'Ubuntu 20.04 LTS',
    Image: 'ubuntu:20.04',
    Shell: '/bin/bash',
    Description: 'Stable older LTS version',
    category: 'popular',
    icon: '🐧',
    size: '72 MB',
    tags: ['LTS', 'Stable'],
    version: '20.04',
  },
  'debian-12': {
    Name: 'Debian 12 (Bookworm)',
    Image: 'debian:12-slim',
    Shell: '/bin/bash',
    Description: 'Latest stable Debian release',
    category: 'popular',
    icon: '🌀',
    size: '74 MB',
    tags: ['Stable', 'Reliable'],
    version: '12',
  },
  'debian-11': {
    Name: 'Debian 11 (Bullseye)',
    Image: 'debian:11-slim',
    Shell: '/bin/bash',
    Description: 'Previous stable Debian',
    category: 'popular',
    icon: '🌀',
    size: '71 MB',
    tags: ['Stable', 'Mature'],
    version: '11',
  },

  // LIGHTWEIGHT DISTRIBUTIONS
  'alpine-3.19': {
    Name: 'Alpine 3.19',
    Image: 'alpine:3.19',
    Shell: '/bin/sh',
    Description: 'Ultra-lightweight, security-focused',
    category: 'lightweight',
    icon: '🏔️',
    size: '7 MB',
    tags: ['Minimal', 'Fast', 'Secure'],
    version: '3.19',
  },
  'alpine-3.18': {
    Name: 'Alpine 3.18',
    Image: 'alpine:3.18',
    Shell: '/bin/sh',
    Description: 'Previous Alpine version',
    category: 'lightweight',
    icon: '🏔️',
    size: '7 MB',
    tags: ['Minimal', 'Fast'],
    version: '3.18',
  },
  'alpine-edge': {
    Name: 'Alpine Edge',
    Image: 'alpine:edge',
    Shell: '/bin/sh',
    Description: 'Cutting-edge Alpine builds',
    category: 'lightweight',
    icon: '🏔️',
    size: '7 MB',
    tags: ['Bleeding-edge', 'Latest'],
    version: 'edge',
  },
  'busybox': {
    Name: 'BusyBox',
    Image: 'busybox:latest',
    Shell: '/bin/sh',
    Description: 'Ultra-minimal Unix utilities',
    category: 'lightweight',
    icon: '📦',
    size: '4 MB',
    tags: ['Tiny', 'Minimal'],
    version: 'latest',
  },

  // ENTERPRISE DISTRIBUTIONS
  'rocky-9': {
    Name: 'Rocky Linux 9',
    Image: 'rockylinux:9',
    Shell: '/bin/bash',
    Description: 'RHEL-compatible, enterprise-grade',
    category: 'enterprise',
    icon: '⛰️',
    size: '145 MB',
    tags: ['Enterprise', 'RHEL-compatible'],
    version: '9',
  },
  'rocky-8': {
    Name: 'Rocky Linux 8',
    Image: 'rockylinux:8',
    Shell: '/bin/bash',
    Description: 'Stable enterprise Linux',
    category: 'enterprise',
    icon: '⛰️',
    size: '140 MB',
    tags: ['Enterprise', 'Stable'],
    version: '8',
  },
  'alma-9': {
    Name: 'AlmaLinux 9',
    Image: 'almalinux:9',
    Shell: '/bin/bash',
    Description: 'CentOS alternative, community-driven',
    category: 'enterprise',
    icon: '🏢',
    size: '143 MB',
    tags: ['Enterprise', 'CentOS-like'],
    version: '9',
  },
  'fedora-39': {
    Name: 'Fedora 39',
    Image: 'fedora:39',
    Shell: '/bin/bash',
    Description: 'Cutting-edge features, Red Hat sponsored',
    category: 'enterprise',
    icon: '🎩',
    size: '180 MB',
    tags: ['Modern', 'Innovation'],
    version: '39',
  },
  'opensuse-leap': {
    Name: 'openSUSE Leap',
    Image: 'opensuse/leap:latest',
    Shell: '/bin/bash',
    Description: 'Stable, enterprise-ready SUSE',
    category: 'enterprise',
    icon: '🦎',
    size: '110 MB',
    tags: ['Stable', 'Enterprise'],
    version: 'latest',
  },

  // DEVELOPMENT ENVIRONMENTS
  'node-20': {
    Name: 'Node.js 20 LTS',
    Image: 'node:20-alpine',
    Shell: '/bin/sh',
    Description: 'Latest Node.js LTS with npm',
    category: 'development',
    icon: '💚',
    size: '120 MB',
    tags: ['JavaScript', 'npm', 'LTS'],
    version: '20',
  },
  'node-18': {
    Name: 'Node.js 18 LTS',
    Image: 'node:18-alpine',
    Shell: '/bin/sh',
    Description: 'Stable Node.js LTS',
    category: 'development',
    icon: '💚',
    size: '115 MB',
    tags: ['JavaScript', 'npm'],
    version: '18',
  },
  'python-3.12': {
    Name: 'Python 3.12',
    Image: 'python:3.12-alpine',
    Shell: '/bin/sh',
    Description: 'Latest Python with pip',
    category: 'development',
    icon: '🐍',
    size: '50 MB',
    tags: ['Python', 'pip', 'Latest'],
    version: '3.12',
  },
  'python-3.11': {
    Name: 'Python 3.11',
    Image: 'python:3.11-alpine',
    Shell: '/bin/sh',
    Description: 'Stable Python release',
    category: 'development',
    icon: '🐍',
    size: '48 MB',
    tags: ['Python', 'pip'],
    version: '3.11',
  },
  'golang-1.22': {
    Name: 'Go 1.22',
    Image: 'golang:1.22-alpine',
    Shell: '/bin/sh',
    Description: 'Latest Go compiler and tools',
    category: 'development',
    icon: '🔷',
    size: '235 MB',
    tags: ['Go', 'Golang', 'Latest'],
    version: '1.22',
  },
  'rust-latest': {
    Name: 'Rust Latest',
    Image: 'rust:alpine',
    Shell: '/bin/sh',
    Description: 'Rust toolchain with cargo',
    category: 'development',
    icon: '🦀',
    size: '1.2 GB',
    tags: ['Rust', 'Cargo'],
    version: 'latest',
  },
  'openjdk-21': {
    Name: 'OpenJDK 21',
    Image: 'openjdk:21-slim',
    Shell: '/bin/bash',
    Description: 'Latest LTS Java Development Kit',
    category: 'development',
    icon: '☕',
    size: '360 MB',
    tags: ['Java', 'JDK', 'LTS'],
    version: '21',
  },
  'ruby-3.3': {
    Name: 'Ruby 3.3',
    Image: 'ruby:3.3-alpine',
    Shell: '/bin/sh',
    Description: 'Ruby with gems and bundler',
    category: 'development',
    icon: '💎',
    size: '52 MB',
    tags: ['Ruby', 'Gems'],
    version: '3.3',
  },

  // SECURITY & TESTING
  'kali-rolling': {
    Name: 'Kali Linux',
    Image: 'kalilinux/kali-rolling',
    Shell: '/bin/bash',
    Description: 'Penetration testing and security',
    category: 'security',
    icon: '🐉',
    size: '125 MB',
    tags: ['Security', 'Pentesting', 'Hacking'],
    version: 'rolling',
  },
  'parrot-security': {
    Name: 'Parrot Security',
    Image: 'parrotsec/security',
    Shell: '/bin/bash',
    Description: 'Security and privacy focused',
    category: 'security',
    icon: '🦜',
    size: '380 MB',
    tags: ['Security', 'Privacy'],
    version: 'latest',
  },

  // SPECIALIZED
  'arch-latest': {
    Name: 'Arch Linux',
    Image: 'archlinux:latest',
    Shell: '/bin/bash',
    Description: 'Rolling release, bleeding-edge',
    category: 'specialized',
    icon: '🏛️',
    size: '400 MB',
    tags: ['Rolling', 'Advanced', 'Customizable'],
    version: 'latest',
  },
  'gentoo': {
    Name: 'Gentoo',
    Image: 'gentoo/stage3:latest',
    Shell: '/bin/bash',
    Description: 'Source-based, highly customizable',
    category: 'specialized',
    icon: '🧬',
    size: '900 MB',
    tags: ['Advanced', 'Compile', 'Custom'],
    version: 'latest',
  },
  'void-linux': {
    Name: 'Void Linux',
    Image: 'voidlinux/voidlinux',
    Shell: '/bin/bash',
    Description: 'Independent, rolling release',
    category: 'specialized',
    icon: '🌌',
    size: '200 MB',
    tags: ['Independent', 'Rolling'],
    version: 'latest',
  },
  'nixos': {
    Name: 'NixOS',
    Image: 'nixos/nix',
    Shell: '/bin/sh',
    Description: 'Declarative, reproducible builds',
    category: 'specialized',
    icon: '❄️',
    size: '250 MB',
    tags: ['Declarative', 'Reproducible'],
    version: 'latest',
  },
};

// Helper function to get images by category
export function getImagesByCategory(category: keyof typeof OS_CATEGORIES): OSImageExtended[] {
  return Object.entries(ALL_OS_IMAGES)
    .filter(([_, image]) => image.category === category)
    .map(([key, image]) => ({ ...image, key }));
}

// Helper function to get all categories with counts
export function getCategoriesWithCounts() {
  const counts: Record<string, number> = {};
  Object.values(ALL_OS_IMAGES).forEach(image => {
    counts[image.category] = (counts[image.category] || 0) + 1;
  });
  return counts;
}

// Map frontend keys to backend keys
export function mapToBackendKey(frontendKey: string): string {
  // Map frontend keys to backend keys
  // Most keys should match exactly between frontend and backend
  
  // List of all supported backend keys
  const supportedKeys = new Set([
    // Popular
    'ubuntu-22.04', 'ubuntu-24.04', 'ubuntu-20.04',
    'debian-12', 'debian-11',
    // Lightweight
    'alpine-3.19', 'alpine-3.18', 'alpine-latest', 'busybox',
    // Enterprise
    'fedora-39', 'fedora-38', 'centos-stream9', 'rockylinux-9', 'almalinux-9',
    // Node.js
    'node-20', 'node-18', 'node-16',
    // Python
    'python-3.12', 'python-3.11', 'python-3.10', 'python-3.9',
    // Go
    'go-1.22', 'go-1.21', 'go-1.20',
    // Rust
    'rust-latest', 'rust-1.75',
    // Java
    'openjdk-21', 'openjdk-17', 'openjdk-11',
    // Ruby
    'ruby-3.3', 'ruby-3.2',
    // PHP
    'php-8.3', 'php-8.2',
    // Specialized
    'archlinux', 'nixos', 'kali',
    // Legacy
    'ubuntu', 'debian', 'alpine'
  ]);
  
  // If exact match, return as-is
  if (supportedKeys.has(frontendKey)) {
    return frontendKey;
  }
  
  // Try to find a similar supported version
  // e.g., 'ubuntu-23.10' → 'ubuntu-24.04'
  if (frontendKey.startsWith('ubuntu-')) return 'ubuntu-22.04';
  if (frontendKey.startsWith('debian-')) return 'debian-12';
  if (frontendKey.startsWith('alpine-')) return 'alpine-3.19';
  if (frontendKey.startsWith('fedora-')) return 'fedora-39';
  if (frontendKey.startsWith('node-')) return 'node-20';
  if (frontendKey.startsWith('python-')) return 'python-3.12';
  if (frontendKey.startsWith('go-')) return 'go-1.22';
  if (frontendKey.startsWith('rust-')) return 'rust-latest';
  if (frontendKey.startsWith('openjdk-')) return 'openjdk-21';
  if (frontendKey.startsWith('ruby-')) return 'ruby-3.3';
  if (frontendKey.startsWith('php-')) return 'php-8.3';
  
  // Default fallback
  return 'alpine-3.19';
}
