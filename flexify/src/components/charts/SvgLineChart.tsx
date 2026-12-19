import React, { useState } from "react";
import { LayoutChangeEvent, StyleSheet, Text, View } from "react-native";
import Svg, { Circle, Line, Path, Text as SvgText } from "react-native-svg";
import { useTheme } from "@/theme/ThemeProvider";

export interface LineDatum {
  label: string;
  value: number;
}

interface SvgLineChartProps {
  data: LineDatum[];
  height?: number;
  unit?: string;
}

export const SvgLineChart: React.FC<SvgLineChartProps> = ({
  data,
  height = 170,
  unit = "lbs",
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
        <Text style={{ color: colors.textMuted }}>Log your weight to see trends</Text>
      </View>
    );
  }

  const values = data.map((d) => d.value);
  const rawMin = Math.min(...values);
  const rawMax = Math.max(...values);
  const spread = Math.max(2, rawMax - rawMin);
  const minVal = rawMin - spread * 0.15;
  const maxVal = rawMax + spread * 0.15;

  const padLeft = 40;
  const padRight = 16;
  const padTop = 18;
  const padBottom = 24;
  const chartW = Math.max(40, width - padLeft - padRight);
  const chartH = height - padTop - padBottom;

  const points = data.map((d, idx) => {
    const x =
      data.length === 1
        ? padLeft + chartW / 2
        : padLeft + (idx / (data.length - 1)) * chartW;
    const y = padTop + chartH - ((d.value - minVal) / (maxVal - minVal)) * chartH;
    return { x, y, ...d };
  });

  const pathD = points
    .map((p, idx) => `${idx === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(" ");

  return (
    <View style={styles.container} onLayout={onLayout}>
      <Svg width={width} height={height}>
        {[0, 0.5, 1].map((ratio) => {
          const y = padTop + chartH * (1 - ratio);
          const v = minVal + (maxVal - minVal) * ratio;
          return (
            <React.Fragment key={ratio}>
              <Line
                x1={padLeft}
                y1={y}
                x2={width - padRight}
                y2={y}
                stroke={colors.border}
                strokeDasharray="3 4"
                strokeWidth={1}
              />
              <SvgText
                x={padLeft - 6}
                y={y + 4}
                fontSize={10}
                fill={colors.textMuted}
                textAnchor="end"
              >
                {v.toFixed(0)}
              </SvgText>
            </React.Fragment>
          );
        })}

        {points.length > 1 ? (
          <Path
            d={pathD}
            fill="none"
            stroke={colors.primary}
            strokeWidth={2.5}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        ) : null}

        {points.map((p, i) => (
          <React.Fragment key={`${p.label}-${i}`}>
            <Circle
              cx={p.x}
              cy={p.y}
              r={4.5}
              fill={colors.surface}
              stroke={colors.primary}
              strokeWidth={2.5}
            />
            {i === 0 || i === points.length - 1 || points.length <= 5 ? (
              <SvgText
                x={p.x}
                y={height - 6}
                fontSize={10}
                fill={colors.textMuted}
                textAnchor="middle"
              >
                {p.label}
              </SvgText>
            ) : null}
          </React.Fragment>
        ))}

        <SvgText
          x={width - padRight}
          y={12}
          fontSize={10}
          fontWeight="600"
          fill={colors.textMuted}
          textAnchor="end"
        >
          {unit}
        </SvgText>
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
