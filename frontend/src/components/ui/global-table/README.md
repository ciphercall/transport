# Global table

`GlobalTable` and `GlobalFilterBar` are independent reusable components. The first consumer is `/new-bank-lists`; the original bank list is unchanged.

```jsx
<GlobalTable
  title="Accounts"
  rows={accounts}
  rowKey="id"
  columns={[
    { id: "name", header: "Name", accessor: row => row.name, hideable: false },
    { id: "balance", header: "Balance", accessor: row => Number(row.balance), align: "right" },
    { id: "notes", header: "Notes", accessor: row => row.notes, hidden: true },
  ]}
  loading={loading}
  error={errorMessage}
  onRetry={reload}
  resetKey={JSON.stringify(filters)}
/>
```

- `accessor` returns the raw value for sorting; `cell(row)` optionally renders custom content. Set `sortable: false` to disable sorting.
- Sorting and pagination are client-side across the supplied rows. Fetch the complete result before passing it in; this is not a server-pagination component.
- Changing `resetKey` returns the view to page one. `initialPageSize` defaults to 10.
- `toolbar` accepts page-specific actions. `labels` overrides UI text, and `locale` controls string sorting.
- Columns can be hidden, rows condensed, and overflow scrolled within the table. Required columns use `hideable: false`.
- `GlobalFilterBar` takes controlled `search`, `values`, filter definitions (`id`, `label`, `options`), and change/reset callbacks. It does not fetch data.
- Both components use existing Tailwind `primary` colors and the app's `dark` class. No global CSS or theme changes are required.
