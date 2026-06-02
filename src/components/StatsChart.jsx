import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';

const PIE_COLORS = ['#1d6b52', '#2d7dd2', '#f28c28', '#8a5cf6', '#d9485f', '#4f5d75'];

export default function StatsChart({
  title,
  subtitle = '',
  type,
  data,
  dataKey,
  secondaryDataKey = '',
  categoryKey = 'label',
  color = '#1d6b52'
}) {
  return (
    <section className="chart-card">
      <div className="section-heading section-heading--chart">
        <div>
          <span className="eyebrow">Analyse</span>
          <h3>{title}</h3>
          {subtitle ? <p className="chart-subtitle">{subtitle}</p> : null}
        </div>
      </div>

      <div className="chart-surface">
        <ResponsiveContainer width="100%" height={280}>
          {type === 'pie' ? (
            <PieChart>
              <Tooltip />
              <Legend />
              <Pie
                data={data}
                dataKey={dataKey}
                nameKey={categoryKey}
                innerRadius={55}
                outerRadius={90}
                paddingAngle={3}
              >
                {data.map((entry, index) => (
                  <Cell key={entry[categoryKey] || index} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                ))}
              </Pie>
            </PieChart>
          ) : type === 'line' ? (
            <LineChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 8 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey={categoryKey} tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey={dataKey} stroke={color} strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
              {secondaryDataKey ? (
                <Line type="monotone" dataKey={secondaryDataKey} stroke="#2d7dd2" strokeWidth={2} dot={{ r: 3 }} />
              ) : null}
            </LineChart>
          ) : (
            <BarChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 8 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey={categoryKey} tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Legend />
              <Bar dataKey={dataKey} fill={color} radius={[8, 8, 0, 0]} />
            </BarChart>
          )}
        </ResponsiveContainer>
      </div>
    </section>
  );
}
