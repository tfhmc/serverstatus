import { useMemo } from "react";
import { ArrowDown, ArrowUp } from "lucide-react";
import type { NodeBasicInfo } from "@/contexts/NodeListContext";
import type { LiveData } from "@/types/LiveData";
import { countryCode, formatByteSize, splitByteSize } from "./format";

type SummaryCardProps = {
  nodes: NodeBasicInfo[];
  liveData: LiveData;
  chinese: boolean;
};

const TEXT = {
  zh: {
    online: "当前在线",
    regions: "点亮地区",
    traffic: "流量概览",
    rate: "网络速率",
    upload: "上传",
    download: "下载",
    aria: "服务器概览",
  },
  en: {
    online: "Online",
    regions: "Regions",
    traffic: "Total Traffic",
    rate: "Network Speed",
    upload: "Upload",
    download: "Download",
    aria: "Server summary",
  },
};

function ByteValue({
  bytes,
  suffix = "",
  label,
  up,
}: {
  bytes: number;
  suffix?: string;
  label: string;
  up: boolean;
}) {
  const { value, unit } = splitByteSize(bytes);

  const description = `${label} ${formatByteSize(bytes)}${suffix}`;

  return (
    <span
      className={`ss-summary__value ${up ? "is-up" : "is-down"}`}
      title={description}
      aria-label={description}
    >
      {up ? <ArrowUp aria-hidden="true" /> : <ArrowDown aria-hidden="true" />}
      <span className="ss-summary__num">{value}</span>
      <span className="ss-summary__unit">
        {unit}
        {suffix}
      </span>
    </span>
  );
}

export default function SummaryCard({ nodes, liveData, chinese }: SummaryCardProps) {
  const labels = chinese ? TEXT.zh : TEXT.en;

  const stats = useMemo(() => {
    const onlineSet = new Set(liveData.online);
    const regions = new Set<string>();
    let online = 0;
    let totalDown = 0;
    let totalUp = 0;
    let speedDown = 0;
    let speedUp = 0;

    for (const node of nodes) {
      const isOnline = onlineSet.has(node.uuid);
      if (isOnline) online += 1;

      const region = countryCode(node.region);
      if (node.region?.trim() && region !== "UN") regions.add(region);

      const record = liveData.data[node.uuid];
      if (!record) continue;
      totalDown += record.network?.totalDown ?? 0;
      totalUp += record.network?.totalUp ?? 0;
      if (isOnline) {
        speedDown += record.network?.down ?? 0;
        speedUp += record.network?.up ?? 0;
      }
    }

    return {
      total: nodes.length,
      online,
      regions: regions.size,
      totalDown,
      totalUp,
      speedDown,
      speedUp,
    };
  }, [nodes, liveData]);

  return (
    <section className="ss-panel ss-summary" aria-label={labels.aria}>
      <div className="ss-summary__item">
        <span className="ss-summary__label">{labels.online}</span>
        <span className="ss-summary__value ss-summary__value--online">
          {stats.online}
          <span className="ss-summary__total">/ {stats.total}</span>
        </span>
      </div>
      <div className="ss-summary__item">
        <span className="ss-summary__label">{labels.regions}</span>
        <span className="ss-summary__value">{stats.regions}</span>
      </div>
      <div className="ss-summary__item">
        <span className="ss-summary__label">{labels.traffic}</span>
        <ByteValue bytes={stats.totalUp} label={labels.upload} up />
        <ByteValue bytes={stats.totalDown} label={labels.download} up={false} />
      </div>
      <div className="ss-summary__item">
        <span className="ss-summary__label">{labels.rate}</span>
        <ByteValue bytes={stats.speedUp} suffix="/s" label={labels.upload} up />
        <ByteValue bytes={stats.speedDown} suffix="/s" label={labels.download} up={false} />
      </div>
    </section>
  );
}
