"use client"

import { ReactNode } from "react"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Settings, Keyboard, RefreshCw } from "lucide-react"

interface MainLayoutProps {
  children: ReactNode
  showKeyboard?: boolean
  onToggleKeyboard?: () => void
}

export function MainLayout({ children, showKeyboard, onToggleKeyboard }: MainLayoutProps) {
  return (
    <div className="min-h-screen bg-background">
      <div className="border-b">
        <div className="container mx-auto px-4 sm:px-6 py-3 sm:py-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-0">
            <div>
              <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold tracking-tight">Sistema POS</h1>
              <p className="text-muted-foreground mt-1 text-xs sm:text-sm">Panel de administración y punto de venta</p>
            </div>
            <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
              {onToggleKeyboard && (
                <Button
                  variant="outline"
                  size="icon"
                  onClick={onToggleKeyboard}
                  className="h-9 w-9"
                >
                  <Keyboard className="h-4 w-4 sm:h-5 sm:w-5" />
                </Button>
              )}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="icon" className="h-9 w-9">
                    <Settings className="h-4 w-4 sm:h-5 sm:w-5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuLabel>Configuración</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => window.location.reload()}>
                    <RefreshCw className="h-4 w-4 mr-2" />
                    Actualizar Datos
                  </DropdownMenuItem>
                  <DropdownMenuItem>Perfil</DropdownMenuItem>
                  <DropdownMenuItem>Preferencias</DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem>Cerrar Sesión</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>
      </div>
      <div className="container mx-auto p-4 sm:p-6">
        {children}
      </div>
    </div>
  )
}

