import SearchInput from '../../../components/common/SearchInput'

type NotebookSearchProps = {
  value: string
  onChange: (value: string) => void
}

export default function NotebookSearch({ value, onChange }: NotebookSearchProps) {
  return (
    <SearchInput
      variant="hero"
      value={value}
      onChange={onChange}
      label="Search notebooks"
      placeholder="Search your notebooks, sources, and conversations..."
    />
  )
}
