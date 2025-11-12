import type {ReactNode} from 'react';

  interface HeaderProps {
      title: string;
      subtitle?: string;
      actions?: ReactNode;
  }

  export function Header({title, subtitle, actions}: HeaderProps) {
      return (
          <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                  <div className="flex items-center justify-between h-16">
                      {/* Ліва частина - назва */}
                      <div className="flex-1">
                          <h1 className="text-xl font-bold text-gray-900">
                              {title}
                          </h1>
                          {subtitle && (
                              <p className="text-sm text-gray-600 mt-0.5">
                                  {subtitle}
                              </p>
                          )}
                      </div>

                      {actions && (
                          <div className="flex items-center gap-3">
                              {actions}
                          </div>
                      )}
                  </div>
              </div>
          </header>
      );
  }