"use client"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { X, Delete, ArrowRight } from "lucide-react"
import { useState } from "react"

interface VirtualKeyboardProps {
  onKeyPress: (key: string) => void
  onBackspace: () => void
  onEnter?: () => void
  onClose?: () => void
  showClose?: boolean
}

export function VirtualKeyboard({ 
  onKeyPress, 
  onBackspace, 
  onEnter,
  onClose,
  showClose = true 
}: VirtualKeyboardProps) {
  const [pressedKey, setPressedKey] = useState<string | null>(null)

  const handleKeyClick = (key: string) => {
    setPressedKey(key)
    onKeyPress(key)
    setTimeout(() => setPressedKey(null), 150)
  }

  const handleBackspace = () => {
    setPressedKey("backspace")
    onBackspace()
    setTimeout(() => setPressedKey(null), 150)
  }

  const handleEnter = () => {
    if (onEnter) {
      setPressedKey("enter")
      onEnter()
      setTimeout(() => setPressedKey(null), 150)
    }
  }

  const KeyButton = ({ 
    value, 
    label, 
    className = "", 
    onClick,
    doubleWidth = false 
  }: { 
    value: string
    label: string
    className?: string
    onClick: () => void
    doubleWidth?: boolean
  }) => (
    <button
      onClick={onClick}
      className={`
        relative
        h-16
        ${doubleWidth ? 'w-32' : 'w-16'}
        rounded-lg
        border-2
        border-gray-300
        dark:border-gray-600
        bg-gradient-to-b
        from-gray-50
        to-gray-100
        dark:from-gray-800
        dark:to-gray-900
        text-2xl
        font-bold
        text-gray-900
        dark:text-gray-100
        shadow-md
        hover:shadow-lg
        active:shadow-sm
        transition-all
        duration-75
        hover:scale-105
        active:scale-95
        active:bg-gradient-to-b
        active:from-gray-200
        active:to-gray-300
        dark:active:from-gray-700
        dark:active:to-gray-800
        ${pressedKey === value ? 'scale-95 shadow-sm bg-gradient-to-b from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-800' : ''}
        ${className}
      `}
      style={{
        boxShadow: pressedKey === value 
          ? 'inset 0 2px 4px rgba(0,0,0,0.2)' 
          : '0 4px 6px rgba(0,0,0,0.1), 0 2px 4px rgba(0,0,0,0.06)'
      }}
    >
      <span className="relative z-10">{label}</span>
      <div 
        className="absolute inset-0 rounded-lg opacity-0 hover:opacity-20 bg-white dark:bg-white transition-opacity"
        style={{
          background: 'radial-gradient(circle at center, rgba(255,255,255,0.3) 0%, transparent 70%)'
        }}
      />
    </button>
  )

  return (
    <Card className="p-6 bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 border-2 border-gray-300 dark:border-gray-700 shadow-2xl">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold text-gray-800 dark:text-gray-200">Teclado Numérico</h3>
        {showClose && onClose && (
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-8 w-8 hover:bg-gray-200 dark:hover:bg-gray-700" 
            onClick={onClose}
          >
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>
      
      <div className="space-y-3">
        <div className="flex gap-3 justify-center">
          <KeyButton value="7" label="7" onClick={() => handleKeyClick("7")} />
          <KeyButton value="8" label="8" onClick={() => handleKeyClick("8")} />
          <KeyButton value="9" label="9" onClick={() => handleKeyClick("9")} />
        </div>
        
        <div className="flex gap-3 justify-center">
          <KeyButton value="4" label="4" onClick={() => handleKeyClick("4")} />
          <KeyButton value="5" label="5" onClick={() => handleKeyClick("5")} />
          <KeyButton value="6" label="6" onClick={() => handleKeyClick("6")} />
        </div>
        
        <div className="flex gap-3 justify-center">
          <KeyButton value="1" label="1" onClick={() => handleKeyClick("1")} />
          <KeyButton value="2" label="2" onClick={() => handleKeyClick("2")} />
          <KeyButton value="3" label="3" onClick={() => handleKeyClick("3")} />
        </div>
        
        <div className="flex gap-3 justify-center">
          <KeyButton 
            value="0" 
            label="0" 
            onClick={() => handleKeyClick("0")} 
            doubleWidth={true}
          />
          <KeyButton value="." label="." onClick={() => handleKeyClick(".")} />
        </div>
        
        <div className="flex gap-3 justify-center items-center mt-4">
          <button
            onClick={handleBackspace}
            className={`
              relative
              h-16
              px-8
              rounded-lg
              border-2
              border-red-300
              dark:border-red-700
              bg-gradient-to-b
              from-red-500
              to-red-600
              dark:from-red-700
              dark:to-red-800
              text-white
              font-semibold
              shadow-md
              hover:shadow-lg
              active:shadow-sm
              transition-all
              duration-75
              hover:scale-105
              active:scale-95
              flex
              items-center
              justify-center
              gap-2
              ${pressedKey === "backspace" ? 'scale-95 shadow-sm' : ''}
            `}
            style={{
              boxShadow: pressedKey === "backspace" 
                ? 'inset 0 2px 4px rgba(0,0,0,0.3)' 
                : '0 4px 6px rgba(0,0,0,0.2), 0 2px 4px rgba(0,0,0,0.1)'
            }}
          >
            <Delete className="h-5 w-5" />
            <span>Borrar</span>
          </button>
          {onEnter && (
            <button
              onClick={handleEnter}
              className={`
                relative
                h-16
                px-8
                rounded-lg
                border-2
                border-blue-300
                dark:border-blue-700
                bg-gradient-to-b
                from-blue-500
                to-blue-600
                dark:from-blue-700
                dark:to-blue-800
                text-white
                font-semibold
                shadow-md
                hover:shadow-lg
                active:shadow-sm
                transition-all
                duration-75
                hover:scale-105
                active:scale-95
                flex
                items-center
                justify-center
                gap-2
                ${pressedKey === "enter" ? 'scale-95 shadow-sm' : ''}
              `}
              style={{
                boxShadow: pressedKey === "enter" 
                  ? 'inset 0 2px 4px rgba(0,0,0,0.3)' 
                  : '0 4px 6px rgba(0,0,0,0.2), 0 2px 4px rgba(0,0,0,0.1)'
              }}
            >
              <ArrowRight className="h-5 w-5" />
              <span>Enter</span>
            </button>
          )}
        </div>
      </div>
    </Card>
  )
}

