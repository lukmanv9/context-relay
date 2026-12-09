import React, { useEffect, useState } from "react";
import ForgeReconciler, { Badge, Inline, Lozenge, SectionMessage, Spinner, Stack, Text } from "@forge/react";
import { invoke } from "@forge/bridge";

const App = () => {
  const [data, setData] = useState(null);
  useEffect(() => { invoke("getHandoff").then(setData).catch(e => setData({ error: String(e) })); }, []);
  if (!data) return <Spinner label="Building handoff pack" />;
  if (data.error) return <SectionMessage appearance="error"><Text>{data.error}</Text></SectionMessage>;
  const tone = data.verdict === "READY" ? "success" : data.verdict === "READY_WITH_GAPS" ? "inprogress" : "removed";
  return (
    <Stack space="space.150">
      <Inline space="space.100" alignBlock="center">
        <Text weight="bold">Handoff readiness</Text>
        <Badge>{data.score}/100</Badge>
        <Lozenge appearance={tone}>{data.verdict.replaceAll("_", " ")}</Lozenge>
      </Inline>
      {data.deductions.map((d, i) => (
        <Text key={i}>-{d.points} {d.reason} — {d.evidence}</Text>
      ))}
      {data.decisions.length > 0 && <Text weight="bold">Decisions already made</Text>}
      {data.decisions.map((d, i) => <Text key={i}>• {d.text} ({d.who}, {d.when})</Text>)}
      <Text weight="bold">Next actions</Text>
      {data.nextActions.map((a, i) => <Text key={i}>{i + 1}. {a}</Text>)}
    </Stack>
  );
};
ForgeReconciler.render(<React.StrictMode><App /></React.StrictMode>);
