import { useState, useRef } from "react"

export function useKeyboard() {
  const [showKeyboard, setShowKeyboard] = useState(false)
  const [focusedInput, setFocusedInput] = useState<HTMLInputElement | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const handleKeyboardKey = (key: string) => {
    if (focusedInput) {
      const start = focusedInput.selectionStart || 0
      const end = focusedInput.selectionEnd || 0
      const value = focusedInput.value
      const newValue = value.substring(0, start) + key + value.substring(end)
      focusedInput.value = newValue
      focusedInput.setSelectionRange(start + 1, start + 1)
      
      focusedInput.dispatchEvent(new Event("input", { bubbles: true }))
    }
  }

  const handleKeyboardBackspace = () => {
    if (focusedInput) {
      const start = focusedInput.selectionStart || 0
      const end = focusedInput.selectionEnd || 0
      const value = focusedInput.value
      
      if (start === end && start > 0) {
        const newValue = value.substring(0, start - 1) + value.substring(start)
        focusedInput.value = newValue
        focusedInput.setSelectionRange(start - 1, start - 1)
        focusedInput.dispatchEvent(new Event("input", { bubbles: true }))
      } else if (start !== end) {
        const newValue = value.substring(0, start) + value.substring(end)
        focusedInput.value = newValue
        focusedInput.setSelectionRange(start, start)
        focusedInput.dispatchEvent(new Event("input", { bubbles: true }))
      }
    }
  }

  return {
    showKeyboard,
    setShowKeyboard,
    focusedInput,
    setFocusedInput,
    inputRef,
    handleKeyboardKey,
    handleKeyboardBackspace,
  }
}

