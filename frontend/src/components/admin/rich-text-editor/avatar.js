export const DEFAULT_AVATAR_IMAGE = '/assets/images/avatar.png'

export function fallbackToDefaultAvatar(event) {
  if (event.currentTarget.getAttribute('src') !== DEFAULT_AVATAR_IMAGE) {
    event.currentTarget.src = DEFAULT_AVATAR_IMAGE
  }
}
