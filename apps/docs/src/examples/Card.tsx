import { Button, Card, Typography } from "@nyaapet/ui";
import { useId, useState } from "react";

export default function Example() {
  const titleId = useId();
  const [expanded, setExpanded] = useState(false);
  return (
    <Card
      role="region"
      aria-labelledby={titleId}
      title={
        <Typography.Title level={3} id={titleId}>
          随身清单
        </Typography.Title>
      }
      extra={
        <Button
          type="button"
          variant="ghost"
          aria-expanded={expanded}
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? "收起" : "查看全部"}
        </Button>
      }
    >
      <ul>
        <li>地图</li>
        {expanded && <li>水壶</li>}
      </ul>
    </Card>
  );
}
