import { Document, Page, Text, View, StyleSheet, Image } from '@react-pdf/renderer';
import type { Inspection, InspectionItem } from './types';

const styles = StyleSheet.create({
  page: {
    paddingTop: 56,
    paddingBottom: 56,
    paddingHorizontal: 56,
    fontSize: 11,
    color: '#191919',
    fontFamily: 'Helvetica',
  },
  title: { fontSize: 22, fontWeight: 700, marginBottom: 4 },
  subtitle: { fontSize: 11, color: '#787774', marginBottom: 4 },
  meta: { fontSize: 9, color: '#787774', marginBottom: 24 },
  roomHeader: {
    fontSize: 13,
    fontWeight: 700,
    marginTop: 18,
    marginBottom: 8,
    paddingBottom: 4,
    borderBottom: '1pt solid #E5E5E2',
  },
  item: {
    marginBottom: 14,
    paddingTop: 8,
    paddingBottom: 8,
    borderBottom: '0.5pt solid #ECEAE5',
  },
  itemRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  itemName: { fontSize: 12, fontWeight: 700 },
  condBadge: {
    fontSize: 9,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    fontWeight: 700,
  },
  notes: { marginTop: 4, fontSize: 10, color: '#37352F', lineHeight: 1.4 },
  photos: { marginTop: 8, flexDirection: 'row', gap: 6, flexWrap: 'wrap' },
  photo: { width: 110, height: 110, objectFit: 'cover', borderRadius: 4 },
  footer: {
    position: 'absolute',
    bottom: 24,
    left: 56,
    right: 56,
    fontSize: 8,
    color: '#A5A29A',
    textAlign: 'center',
  },
});

const condColor: Record<string, { bg: string; fg: string; label: string }> = {
  good:    { bg: '#E5F4ED', fg: '#0F7B5A', label: 'Good' },
  fair:    { bg: '#F7EFD9', fg: '#B07A1F', label: 'Fair' },
  poor:    { bg: '#F7E3D6', fg: '#C75A2B', label: 'Poor' },
  damaged: { bg: '#F6DCDC', fg: '#B23A3A', label: 'Damaged' },
};

type Options = { includePhotos: boolean };

export function InspectionPDF({
  inspection,
  items,
  options,
}: {
  inspection: Inspection;
  items: InspectionItem[];
  options: Options;
}) {
  // Group by room; items with no room appear under "Other"
  const grouped = new Map<string, InspectionItem[]>();
  for (const item of items) {
    const key = item.room || 'Other';
    if (!grouped.has(key)) grouped.set(key, []);
    grouped.get(key)!.push(item);
  }
  const roomOrder = Array.from(grouped.keys()).sort((a, b) => {
    if (a === 'Other') return 1;
    if (b === 'Other') return -1;
    return a.localeCompare(b);
  });

  const generatedOn = new Date().toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <Document title={inspection.title || 'Move-in Inspection'}>
      <Page size="LETTER" style={styles.page}>
        <Text style={styles.title}>{inspection.title || 'Move-in Inspection'}</Text>
        {inspection.address ? <Text style={styles.subtitle}>{inspection.address}</Text> : null}
        <Text style={styles.meta}>
          {items.length} item{items.length === 1 ? '' : 's'} · Generated {generatedOn}
        </Text>

        {roomOrder.map((room) => (
          <View key={room} wrap={false} style={{ marginBottom: 4 }}>
            <Text style={styles.roomHeader}>{room}</Text>
            {grouped.get(room)!.map((item) => {
              const cc = condColor[item.condition] ?? condColor.good;
              return (
                <View key={item.id} style={styles.item} wrap={false}>
                  <View style={styles.itemRow}>
                    <Text style={styles.itemName}>{item.name || 'Untitled item'}</Text>
                    <Text style={[styles.condBadge, { backgroundColor: cc.bg, color: cc.fg }]}>
                      {cc.label}
                    </Text>
                  </View>
                  {item.notes ? <Text style={styles.notes}>{item.notes}</Text> : null}
                  {options.includePhotos && item.photos.length > 0 ? (
                    <View style={styles.photos}>
                      {item.photos.slice(0, 6).map((url) => (
                        <Image key={url} src={url} style={styles.photo} />
                      ))}
                    </View>
                  ) : null}
                </View>
              );
            })}
          </View>
        ))}

        <Text
          style={styles.footer}
          render={({ pageNumber, totalPages }) => `${pageNumber} / ${totalPages}`}
          fixed
        />
      </Page>
    </Document>
  );
}
