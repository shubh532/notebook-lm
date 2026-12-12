import { useState } from 'react'
import type { SubmitEvent } from 'react'
import { Button, TextField } from '../../../../components/ui'
import { parseWebsiteUrl } from '../../utils/url'
import styles from './AddSources.module.css'

type WebsiteTabProps = {
  onAddWebsite: (url: string) => string | null
}

export default function WebsiteTab({ onAddWebsite }: WebsiteTabProps) {
  const [url, setUrl] = useState('')
  const [error, setError] = useState<string>()

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!parseWebsiteUrl(url)) {
      setError('Enter a valid website address, for example https://example.com/article')
      return
    }

    try {
      const problem = onAddWebsite(url)
      if (problem) setError(problem)
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not add the website')
    }
  }

  return (
    <form className={styles.tab} onSubmit={handleSubmit} noValidate>
      <TextField
        label="Website URL"
        type="url"
        inputMode="url"
        placeholder="https://example.com/article"
        hint="YouTube links are supported too."
        value={url}
        onChange={(event) => {
          setUrl(event.target.value)
          setError(undefined)
        }}
        error={error}
        data-autofocus
      />
      <div className={styles.actions}>
        <Button type="submit">Add website</Button>
      </div>
    </form>
  )
}
