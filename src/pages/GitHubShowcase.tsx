import { useEffect, useState } from 'react'
import { Clock3, GitFork, RefreshCw, Star } from 'lucide-react'
import { githubProfile, projects } from '../data/catalogue'

interface RepoFacts {
  name: string
  description: string | null
  language: string | null
  stargazers_count: number
  forks_count: number
  topics: string[]
  updated_at: string
}
interface Snapshot {
  savedAt: number
  repos: RepoFacts[]
}
const storageKey = 'chanducore.public-repos.v1'
const maxAge = 30 * 60 * 1000
const featured = projects.filter((item) => item.githubUrl)
const repoName = (url: string) => url.split('/').pop() ?? ''
const names = new Set(featured.map((item) => repoName(item.githubUrl!)))
const validRepo = (value: unknown): value is RepoFacts => {
  if (!value || typeof value !== 'object') return false
  const repo = value as Partial<RepoFacts>
  return (
    typeof repo.name === 'string' &&
    names.has(repo.name) &&
    (typeof repo.description === 'string' || repo.description === null) &&
    (typeof repo.language === 'string' || repo.language === null) &&
    typeof repo.stargazers_count === 'number' &&
    typeof repo.forks_count === 'number' &&
    Array.isArray(repo.topics) &&
    repo.topics.every((topic) => typeof topic === 'string') &&
    typeof repo.updated_at === 'string' &&
    Number.isFinite(Date.parse(repo.updated_at))
  )
}
function cachedSnapshot(): Snapshot | null {
  try {
    const value = JSON.parse(localStorage.getItem(storageKey) ?? 'null') as Partial<Snapshot> | null
    if (
      value &&
      Number.isFinite(value.savedAt) &&
      Array.isArray(value.repos) &&
      value.repos.every(validRepo)
    ) {
      return { savedAt: value.savedAt!, repos: value.repos }
    }
  } catch {
    /* Storage can be unavailable in a private session. */
  }
  return null
}

export function GitHubShowcase() {
  const [snapshot, setSnapshot] = useState<Snapshot | null>(cachedSnapshot)
  const [refresh, setRefresh] = useState(0)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  useEffect(() => {
    const cache = cachedSnapshot()
    if (!refresh && cache && Date.now() - cache.savedAt < maxAge) return
    const controller = new AbortController()
    let cancelled = false
    const timeout = window.setTimeout(() => controller.abort(), 12000)
    async function load() {
      setLoading(true)
      setMessage('')
      try {
        const url =
          'https://api.github.com/users/' +
          githubProfile.split('/').pop() +
          '/repos?per_page=100&sort=updated'
        const response = await fetch(url, {
          signal: controller.signal,
          headers: { Accept: 'application/vnd.github+json' },
        })
        if ([403, 429].includes(response.status))
          throw new Error(
            'GitHub has limited requests. You can refresh the repository details later.',
          )
        if (!response.ok) throw new Error()
        const payload: unknown = await response.json()
        if (!Array.isArray(payload)) throw new Error()
        const next = { savedAt: Date.now(), repos: payload.filter(validRepo) }
        if (cancelled) return
        setSnapshot(next)
        try {
          localStorage.setItem(storageKey, JSON.stringify(next))
        } catch {
          /* In-memory results remain available. */
        }
      } catch (err) {
        if (cancelled) return
        const limited = err instanceof Error && err.message.startsWith('GitHub has limited')
        setMessage(
          (limited ? err.message : 'GitHub details are unavailable.') +
            (cache ? ' Showing saved details.' : ' Showing the portfolio catalogue.'),
        )
      } finally {
        window.clearTimeout(timeout)
        if (!cancelled) setLoading(false)
      }
    }
    void load()
    return () => {
      cancelled = true
      controller.abort()
      window.clearTimeout(timeout)
    }
  }, [refresh])
  return (
    <section className="cc-repositories" aria-labelledby="cc-github-heading">
      <div className="cc-shelf-heading">
        <div>
          <p className="cc-overline">Source code</p>
          <h2 id="cc-github-heading">On GitHub</h2>
        </div>
        <button
          className="cc-quiet-action"
          type="button"
          disabled={loading}
          onClick={() => setRefresh((value) => value + 1)}
        >
          <RefreshCw size={15} aria-hidden="true" />
          Refresh
        </button>
      </div>
      <p className="cc-api-status" role="status">
        {loading
          ? 'Loading repository details…'
          : message ||
            (snapshot
              ? 'Repository details refreshed ' + new Date(snapshot.savedAt).toLocaleString()
              : '')}
      </p>
      <div className="cc-repo-grid">
        {featured.map((item) => {
          const url = item.githubUrl!
          const repo = snapshot?.repos.find((entry) => entry.name === repoName(url))
          return (
            <article className="cc-repo" key={item.id}>
              <h3>
                <a href={url}>{repoName(url)}</a>
              </h3>
              <p>{repo?.description || item.description}</p>
              {repo ? (
                <>
                  <div className="cc-repo-facts">
                    {repo.language && <span>{repo.language}</span>}
                    <span>
                      <Star size={14} aria-hidden="true" />
                      {repo.stargazers_count} stars
                    </span>
                    <span>
                      <GitFork size={14} aria-hidden="true" />
                      {repo.forks_count} forks
                    </span>
                    <span>
                      <Clock3 size={14} aria-hidden="true" />
                      <time dateTime={repo.updated_at}>
                        {new Date(repo.updated_at).toLocaleDateString(undefined, {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                        })}
                      </time>
                    </span>
                  </div>
                  {repo.topics.length > 0 && <p className="cc-topics">{repo.topics.join(' · ')}</p>}
                </>
              ) : (
                loading && <div className="cc-skeleton" aria-hidden="true" />
              )}
            </article>
          )
        })}
      </div>
      <a className="cc-text-link" href={githubProfile + '?tab=repositories'}>
        See all repositories on GitHub
      </a>
    </section>
  )
}
