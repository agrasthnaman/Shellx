// Container data that might be fetched from backend
// For now, hardcoded for type safety
export const container = {
  OSImages: {
    alpine: {
      Name: 'Alpine Linux',
      Image: 'alpine:3.19',
      Shell: '/bin/sh',
      Description: 'Lightweight Linux (5MB)',
    },
    ubuntu: {
      Name: 'Ubuntu',
      Image: 'ubuntu:22.04',
      Shell: '/bin/bash',
      Description: 'Popular Linux distro',
    },
    debian: {
      Name: 'Debian',
      Image: 'debian:12-slim',
      Shell: '/bin/bash',
      Description: 'Stable Linux distro',
    },
  },
};
