import { Octokit } from '@octokit/rest'
import { DepotLocation } from './types'

/**
 * Pushes a commit to the desired branch and repository with the new depot json.
 * @param json The json string to push.
 * @param dest The destination repository, branch, and path.
 * @param client
 */
export async function pushDepotJsonToGithub(
  json: string,
  dest: DepotLocation,
  message: string,
  client: Octokit,
  sha: string | undefined,
): Promise<void> {
  await client.repos.createOrUpdateFileContents({
    ...dest,
    content: Buffer.from(json).toString('base64'),
    message,
    sha
  })
}

/** SHA of git's empty tree, which exists implicitly in every repository. */
const EMPTY_TREE_SHA = '4b825dc642cb6eb9a060e54bf8d69288fbee4904'

/**
 * Creates the depot branch as an empty orphan branch.
 * @param dest The destination repository and branch.
 * @param client
 */
export async function createDepotBranch(
  dest: DepotLocation,
  client: Octokit
): Promise<void> {
  const { owner, repo, branch } = dest
  const commit = await client.git.createCommit({
    owner,
    repo,
    message: `Initialize ${branch} branch`,
    tree: EMPTY_TREE_SHA,
    parents: []
  })
  await client.git.createRef({
    owner,
    repo,
    ref: `refs/heads/${branch}`,
    sha: commit.data.sha
  })
}
