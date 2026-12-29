import "server-only";
import { connectDB } from "@/lib/db/mongo";
import { AwardModel } from "@/lib/db/models/Award";
import { EducationModel } from "@/lib/db/models/Education";
import { EventModel } from "@/lib/db/models/Event";
import { RoleModel } from "@/lib/db/models/Role";
import { SiteSettingsModel } from "@/lib/db/models/SiteSettings";
import { formatRolePeriodText } from "@/lib/public/experience";
import { buildTimeline, type Timeline, type TimelineSources } from "@/lib/public/timeline-rule";

export async function getPublicTimeline(): Promise<Timeline> {
  await connectDB();
  const published = { publicationStatus: "published" } as const;
  const order = { displayOrder: 1, createdAt: 1 } as const;

  const [roles, education, events, awards, settings] = await Promise.all([
    RoleModel.find(published).sort(order).lean<TimelineSources["roles"]>(),
    EducationModel.find(published).sort(order).lean<TimelineSources["education"]>(),
    EventModel.find(published).sort(order).lean<TimelineSources["events"]>(),
    AwardModel.find(published).sort(order).lean<TimelineSources["awards"]>(),
    SiteSettingsModel.findOne({ key: "main" }, "timelineYear").lean<{ timelineYear?: number }>(),
  ]);

  return buildTimeline({ roles, education, events, awards, timelineYear: settings?.timelineYear }, (record) =>
    formatRolePeriodText(
      record.startDate,
      record.startDatePrecision,
      record.endDate,
      record.endDatePrecision,
      record.isCurrent,
    ),
  );
}
