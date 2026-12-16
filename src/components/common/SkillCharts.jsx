import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { SKILLS } from '../../constants/theme.js';

export default function SkillCharts({ progress, sessions = [] }) {
  const skillData = [
    {
      skill: 'Working Memory',
      mastery: progress?.skills?.working_memory?.score || 0,
      accuracy: progress?.skills?.working_memory?.avgAccuracy || 0,
      stars: progress?.skills?.working_memory?.starsEarned || 0,
      fill: SKILLS.working_memory.color,
    },
    {
      skill: 'Attention',
      mastery: progress?.skills?.attention?.score || 0,
      accuracy: progress?.skills?.attention?.avgAccuracy || 0,
      stars: progress?.skills?.attention?.starsEarned || 0,
      fill: SKILLS.attention.color,
    },
    {
      skill: 'Pattern Recognition',
      mastery: progress?.skills?.pattern_recognition?.score || 0,
      accuracy: progress?.skills?.pattern_recognition?.avgAccuracy || 0,
      stars: progress?.skills?.pattern_recognition?.starsEarned || 0,
      fill: SKILLS.pattern_recognition.color,
    },
  ];

  const recentTrend = [...sessions]
    .slice(0, 8)
    .reverse()
    .map((s, idx) => ({
      label: `S${idx + 1} (L${s.level})`,
      accuracy: s.accuracy,
      stars: s.starsEarned,
      game: s.gameId,
    }));

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
      <div className="rounded-3xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
        <h3 className="text-base font-bold text-[#1E293B]">Skill-Wise Mastery & Accuracy (%)</h3>
        <p className="text-xs text-[#52637A]">
          Combines completed levels, stars earned, and session accuracy across the three core skills.
        </p>
        <div className="mt-4 h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={skillData} margin={{ top: 10, right: 16, left: -12, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis dataKey="skill" tick={{ fontSize: 12, fill: '#475569' }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: '#475569' }} />
              <Tooltip
                contentStyle={{
                  borderRadius: '14px',
                  borderColor: '#DCE6F2',
                  fontSize: '13px',
                }}
              />
              <Bar dataKey="mastery" name="Skill Score" fill="#4A89BD" radius={[8, 8, 0, 0]} />
              <Bar dataKey="accuracy" name="Avg Accuracy %" fill="#6CC4A1" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="rounded-3xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
        {recentTrend.length >= 2 ? (
          <>
            <h3 className="text-base font-bold text-[#1E293B]">Recent Session Comfort & Accuracy</h3>
            <p className="text-xs text-[#52637A]">
              Latest {recentTrend.length} completed learning sessions (chronological order).
            </p>
            <div className="mt-4 h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={recentTrend} margin={{ top: 10, right: 16, left: -12, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#475569' }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: '#475569' }} />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '14px',
                      borderColor: '#DCE6F2',
                      fontSize: '13px',
                    }}
                  />
                  <Bar dataKey="accuracy" name="Accuracy %" fill="#7C6BC4" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </>
        ) : (
          <>
            <h3 className="text-base font-bold text-[#1E293B]">Skill Balance Radar</h3>
            <p className="text-xs text-[#52637A]">
              Visual balance across Working Memory, Attention, and Pattern Recognition.
            </p>
            <div className="mt-4 h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={skillData}>
                  <PolarGrid stroke="#DCE6F2" />
                  <PolarAngleAxis dataKey="skill" tick={{ fontSize: 12, fill: '#334155' }} />
                  <PolarRadiusAxis domain={[0, 100]} tick={{ fontSize: 10 }} />
                  <Radar
                    name="Skill Score"
                    dataKey="mastery"
                    stroke="#3B729F"
                    fill="#6EA8D8"
                    fillOpacity={0.45}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
