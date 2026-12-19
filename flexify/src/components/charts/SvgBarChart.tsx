import React, { useState } from "react";
import { LayoutChangeEvent, StyleSheet, Text, View } from "react-native";
import Svg, { Line, Rect, Text as SvgText } from "react-native-svg";
import { useTheme } from "@/theme/ThemeProvider";

export interface BarDatum {
  label: string;
  value: number;
}

interface SvgBarChartProps {
  data: BarDatum[];
  height?: number;
  barColor?: string;
  valueFormatter?: (v: number) => string;
}

export const SvgBarChart: React.FC<SvgBarChartProps> = ({
  data,
  height = 175,
  barColor,
  valueFormatter = (v) => String(v),
}) => {
  const { colors } = useTheme();
  const [width, setWidth] = useState(300);

  const onLayout = (e: LayoutChangeEvent) => {
    const nextW = Math.floor(e.nativeEvent.layout.width);
    if (nextW > 0) setWidth(nextW);
  };

  if (data.length === 0) {
    return (
      <View style={[styles.empty, { height }]}>
        <Text style={{ color: colors.textMuted }}>No data yet</Text>
      </View>
    );
  }

  const maxVal = Math.max(1, ...data.map((d) => d.value));
  const padTop = 22;
  const padBottom = 26;
  const padX = 8;
  const chartH = height - padTop - padBottom;
  const slotW = (width - padX * 2) / data.length;
  const barW = Math.min(28, Math.max(10, slotW * 0.56));
  const fill = barColor ?? colors.primary;

  return (
    <View style={styles.container} onLayout={onLayout}>
      <Svg width={width} height={height}>
        {[0, 0.5, 1].map((ratio) => {
          const y = padTop + chartH * (1 - ratio);
          return (
            <Line
              key={ratio}
              x1={padX}
              y1={y}
              x2={width - padX}
              y2={y}
              stroke={colors.border}
              strokeDasharray="3 4"
              strokeWidth={1}
            />
          );
        })}

        {data.map((d, i) => {
          const ratio = d.value / maxVal;
          const h = Math.max(d.value > 0 ? 4 : 2, ratio * chartH);
          const x = padX + i * slotW + (slotW - barW) / 2;
          const y = padTop + chartH - h;
          const cx = x + barW / 2;

          return (
            <React.Fragment key={`${d.label}-${i}`}>
              <Rect
                x={x}
                y={y}
                width={barW}
                height={h}
                rx={6}
                fill={d.value > 0 ? fill : colors.surfaceMuted}
              />
              {d.value > 0 ? (
                <SvgText
                  x={cx}
                  y={y - 6}
                  fontSize={10}
                  fontWeight="700"
                  fill={colors.textSecondary}
                  textAnchor="middle"
                >
                  {valueFormatter(d.value)}
                </SvgText>
              ) : null}
              <SvgText
                x={cx}
                y={height - 6}
                fontSize={10}
                fontWeight="600"
                fill={colors.textMuted}
                textAnchor="middle"
              >
                {d.label}
              </SvgText>
            </React.Fragment>
          );
        })}
      </Svg>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: "100%",
  },
  empty: {
    alignItems: "center",
    justifyContent: "center",
  },
});
