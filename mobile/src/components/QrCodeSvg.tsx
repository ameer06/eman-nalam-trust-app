import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Rect } from 'react-native-svg';
import { Colors, Radius, Spacing } from '../constants/theme';

interface QrCodeSvgProps {
  value: string;
  size?: number;
  foreground?: string;
}

const GRID_SIZE = 21;

function isFinderCell(r: number, c: number): boolean | null {
  const inTopLeft = r < 7 && c < 7;
  const inTopRight = r < 7 && c >= GRID_SIZE - 7;
  const inBottomLeft = r >= GRID_SIZE - 7 && c < 7;

  if (!inTopLeft && !inTopRight && !inBottomLeft) return null;

  const localR = r >= GRID_SIZE - 7 ? r - (GRID_SIZE - 7) : r;
  const localC = c >= GRID_SIZE - 7 ? c - (GRID_SIZE - 7) : c;

  if (
    localR === 0 ||
    localR === 6 ||
    localC === 0 ||
    localC === 6 ||
    (localR >= 2 && localR <= 4 && localC >= 2 && localC <= 4)
  ) {
    return true;
  }
  return false;
}

function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export const QrCodeSvg: React.FC<QrCodeSvgProps> = ({
  value,
  size = 148,
  foreground = Colors.emerald900,
}) => {
  const cells = useMemo(() => {
    const matrix: { r: number; c: number }[] = [];
    let state = hashSeed(value || 'EMAN-NALAM');

    for (let r = 0; r < GRID_SIZE; r += 1) {
      for (let c = 0; c < GRID_SIZE; c += 1) {
        const finder = isFinderCell(r, c);
        if (finder !== null) {
          if (finder) matrix.push({ r, c });
          continue;
        }
        // Timing pattern
        if (r === 6 || c === 6) {
          if ((r + c) % 2 === 0) matrix.push({ r, c });
          continue;
        }
        state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
        if ((state & 3) === 0 || (state & 7) === 5) {
          matrix.push({ r, c });
        }
      }
    }
    return matrix;
  }, [value]);

  const cellSize = size / GRID_SIZE;

  return (
    <View style={styles.frame}>
      <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <Rect x={0} y={0} width={size} height={size} fill={Colors.white} />
        {cells.map((cell) => (
          <Rect
            key={`${cell.r}-${cell.c}`}
            x={cell.c * cellSize}
            y={cell.r * cellSize}
            width={cellSize + 0.2}
            height={cellSize + 0.2}
            fill={foreground}
          />
        ))}
      </Svg>
    </View>
  );
};

const styles = StyleSheet.create({
  frame: {
    backgroundColor: Colors.white,
    padding: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: 1.5,
    borderColor: Colors.gold200,
  },
});
