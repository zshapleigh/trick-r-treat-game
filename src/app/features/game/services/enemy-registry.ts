// Runtime enemy stat lookup (keyed by enemy ID prefix for quick access)
// In production this would come from an API, but serves as local fallback

export const ENEMY_REGISTRY: Record<string, { name: string; atk: number; emoji: string }> = {
  'ghost':    { name: 'Shadow Wraith',    atk: 12, emoji: '👻' },
  'zombie':   { name: 'Rotting Zombie',   atk: 15, emoji: '🧟' },
  'spider':   { name: 'Dreadspider',      atk: 18, emoji: '🕷' },
  'skeleton': { name: 'Bone Sentinel',    atk: 22, emoji: '💀' },
  'bat':      { name: 'Vampire Bat Swarm',atk: 14, emoji: '🦇' },
  'eye':      { name: 'The Watching Eye', atk: 25, emoji: '👁' },
  'lich':     { name: 'Lich Apostle',     atk: 35, emoji: '⚗️' },
  'king':     { name: 'The Lich King',    atk: 55, emoji: '💎' },
};
