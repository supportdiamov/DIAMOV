"use client"

import { ChatWidget } from "./chat-widget"

interface ChatWidgetProviderProps {
  /** Si renseigné et différent de PUBLISHED, le widget ne propose pas le contexte annonce (achat / échange). */
  listingStatus?: string
  contextListingId?: string
  contextModel?: string
  contextCapacity?: string
  contextPrice?: number
  contextSellerId?: string
  contextSellerPhone?: string
  contextListingTitle?: string
}

export function ChatWidgetProvider({ listingStatus, ...rest }: ChatWidgetProviderProps) {
  if (listingStatus && listingStatus !== "PUBLISHED") {
    return <ChatWidget />
  }
  return <ChatWidget {...rest} />
}
