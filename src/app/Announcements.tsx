import { Card } from "@/components/Card";
import type { Announcement } from "@/lib/constants";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBullhorn } from "@fortawesome/free-solid-svg-icons";

interface AnnouncementsProps {
  announcements: Announcement[];
}

// Dates have no time of day, so format in UTC to avoid showing the day before.
const dateFormatter = new Intl.DateTimeFormat("en-US", { dateStyle: "long", timeZone: "UTC" });

export default function Announcements({ announcements }: AnnouncementsProps) {
  if (announcements.length === 0) return null;

  const newestFirst = [...announcements].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <>
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-medium">Announcements</h2>
        <FontAwesomeIcon icon={faBullhorn} size="3x" className="text-brand" aria-hidden="true" />
      </div>
      <section className="grid gap-8" aria-label="Announcements">
        {newestFirst.map(({ title, date, body }) => (
          <Card
            key={`${date}-${title}`}
            heading={title}
            description={dateFormatter.format(new Date(date))}
            bio={body}
            className="bg-brand" italic />
        ))}
      </section>
    </>
  );
}
