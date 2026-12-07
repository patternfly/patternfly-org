import React, { useState } from 'react';
import {
  Select,
  SelectGroup,
  MenuToggle,
  MenuSearch,
  MenuSearchInput,
  ToggleGroup,
  ToggleGroupItem,
  Icon,
  Divider,
  Spinner
} from '@patternfly/react-core';
import { useTheme, THEME_TYPES } from '../../hooks/useTheme';

const SunIcon = (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 32 32"
    className="pf-v6-svg"
    fill="var(--pf-t--global--icon--color--regular)"
  >
    <path d="M16 25c-4.963 0-9-4.038-9-9s4.037-9 9-9 9 4.038 9 9-4.037 9-9 9Zm0-16c-3.86 0-7 3.14-7 7s3.14 7 7 7 7-3.14 7-7-3.14-7-7-7Zm0-4a1 1 0 0 1-1-1V1a1 1 0 1 1 2 0v3a1 1 0 0 1-1 1Zm0 27a1 1 0 0 1-1-1v-3a1 1 0 1 1 2 0v3a1 1 0 0 1-1 1ZM4 17H1a1 1 0 1 1 0-2h3a1 1 0 1 1 0 2Zm27 0h-3a1 1 0 1 1 0-2h3a1 1 0 1 1 0 2ZM5.394 27.606a1 1 0 0 1-.707-1.707l2.12-2.12a1 1 0 1 1 1.415 1.413L6.1 27.313a.997.997 0 0 1-.707.293ZM24.485 8.515a1 1 0 0 1-.707-1.707L25.9 4.686a1 1 0 1 1 1.415 1.415l-2.122 2.12a.997.997 0 0 1-.707.294Zm-16.97 0a.997.997 0 0 1-.707-.293L4.686 6.1a1 1 0 1 1 1.415-1.415l2.12 2.122a1 1 0 0 1-.706 1.707Zm19.091 19.091a.997.997 0 0 1-.707-.293l-2.12-2.12a1 1 0 1 1 1.413-1.415l2.122 2.121a1 1 0 0 1-.707 1.707Z"></path>
  </svg>
);
const MoonIcon = (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 32 32"
    className="pf-v6-svg"
    fill="var(--pf-t--global--icon--color--regular)"
  >
    <path d="M16.457 30C8.485 30 2 23.515 2 15.543c0-5.93 3.715-11.345 9.243-13.476a.999.999 0 0 1 1.289 1.3 12.185 12.185 0 0 0-.843 4.487c0 6.869 5.588 12.457 12.457 12.457 1.56 0 3.07-.284 4.487-.844a.998.998 0 0 1 1.3 1.29C27.802 26.285 22.387 30 16.456 30ZM9.992 4.904C6.338 7.134 4 11.177 4 15.544 4 22.412 9.588 28 16.457 28c4.367 0 8.41-2.338 10.639-5.992a14.39 14.39 0 0 1-2.95.302c-7.971 0-14.457-6.485-14.457-14.456 0-1.003.102-1.989.303-2.95Z"></path>
  </svg>
);
const DesktopIcon = (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 32 32"
    className="pf-v6-svg"
    fill="var(--pf-t--global--icon--color--regular)"
  >
    <path d="M23.94 16a1 1 0 0 1-.992-.876 6.957 6.957 0 0 0-6.069-6.062 1 1 0 1 1 .242-1.985 8.953 8.953 0 0 1 7.812 7.8A.999.999 0 0 1 23.94 16ZM16 5a1 1 0 0 1-1-1V1a1 1 0 1 1 2 0v3a1 1 0 0 1-1 1Zm0 27a1 1 0 0 1-1-1v-3a1 1 0 1 1 2 0v3a1 1 0 0 1-1 1ZM4 17H1a1 1 0 1 1 0-2h3a1 1 0 1 1 0 2Zm27 0h-3a1 1 0 1 1 0-2h3a1 1 0 1 1 0 2ZM5.394 27.606a1 1 0 0 1-.707-1.707l2.12-2.12a1 1 0 1 1 1.415 1.413L6.1 27.313a.997.997 0 0 1-.707.293ZM24.485 8.515a1 1 0 0 1-.707-1.707L25.9 4.686a1 1 0 1 1 1.415 1.415l-2.122 2.12a.997.997 0 0 1-.707.294Zm-16.97 0a.997.997 0 0 1-.707-.293L4.686 6.1a1 1 0 1 1 1.415-1.415l2.12 2.122a1 1 0 0 1-.706 1.707Zm19.091 19.091a.997.997 0 0 1-.707-.293l-2.12-2.12a1 1 0 1 1 1.413-1.415l2.122 2.121a1 1 0 0 1-.707 1.707ZM16 24.875c-4.894 0-8.875-3.981-8.875-8.875a8.879 8.879 0 0 1 5.227-8.088.876.876 0 0 1 1.153 1.163 6.945 6.945 0 0 0-.63 2.925A7.133 7.133 0 0 0 20 19.125a6.948 6.948 0 0 0 2.925-.63.876.876 0 0 1 1.163 1.154A8.88 8.88 0 0 1 16 24.875Zm-4.785-14.153A7.135 7.135 0 0 0 8.875 16 7.133 7.133 0 0 0 16 23.125a7.13 7.13 0 0 0 5.278-2.34c-.419.06-.845.09-1.278.09-4.894 0-8.875-3.981-8.875-8.875 0-.433.03-.86.09-1.278Z"></path>
  </svg>
);

const ThemeVariantGroupLabel = () => {
  return (
    <div className="pf-v6-c-menu__group-title" id="theme-selector-variant-title">
      Theme
    </div>
  );
};

const ColorSchemeGroupLabel = () => {
  return (
    <div className="pf-v6-c-menu__group-title" id="theme-selector-color-scheme-title">
      Color scheme
    </div>
  );
};

const ContrastModeGroupLabel = () => {
  return (
    <div className="pf-v6-c-menu__group-title" id="theme-selector-contrast-title">
      Contrast mode
    </div>
  );
};

const DensityGroupLabel = () => {
  return (
    <div className="pf-v6-c-menu__group-title" id="theme-selector-density-title">
      Density
    </div>
  );
};

export const ThemeSelector = ({ id }) => {
  const { mode: themeVariant, setMode: setThemeVariant, modes: themeVariantModes } = useTheme(THEME_TYPES.THEME_VARIANT);
  const { mode: themeMode, setMode: setThemeMode, modes: colorModes } = useTheme(THEME_TYPES.COLOR);
  const {
    mode: contrastMode,
    setMode: setContrastMode,
    modes: contrastModes
  } = useTheme(THEME_TYPES.CONTRAST);
  const {
    mode: densityMode,
    setMode: setDensityMode,
    modes: densityModes
  } = useTheme(THEME_TYPES.DENSITY);
  const [isThemeSelectOpen, setIsThemeSelectOpen] = useState(false);
  // Theme and density visibility are controlled independently.
  const hasThemeSwitcher = process.env.hasThemeSwitcher;
  const hasDensitySwitcher = process.env.hasDensitySwitcher;

  const handleThemeVariantChange = (evt) => {
    setThemeVariant(evt.currentTarget.id);
  };

  const handleThemeChange = (evt) => {
    setThemeMode(evt.currentTarget.id);
  };

  const handleContrastModeChange = (evt) => {
    setContrastMode(evt.currentTarget.id);
  };

  const handleDensityModeChange = (evt) => {
    setDensityMode(evt.currentTarget.id);
  };

  const getThemeDisplayText = (mode) => {
    switch (mode) {
      case colorModes.LIGHT:
        return 'Light';
      case colorModes.DARK:
        return 'Dark';
      default:
        return 'System';
    }
  };

  const getDensityDisplayText = (mode) => {
    switch (mode) {
      case densityModes.COMPACT:
        return 'Compact';
      case densityModes.SPACIOUS:
        return 'Spacious';
      default:
        return 'Default';
    }
  };

  const getThemeIcon = (mode) => {
    if (!colorModes) {
      return <Spinner size="sm" />;
    }
    switch (mode) {
      case colorModes.LIGHT:
        return SunIcon;
      case colorModes.DARK:
        return MoonIcon;
      case colorModes.SYSTEM:
        return DesktopIcon;
      default:
        return DesktopIcon; // Default to system icon
    }
  };

  return (
    <Select
      id={id}
      isOpen={isThemeSelectOpen}
      onOpenChange={(isOpen) => setIsThemeSelectOpen(isOpen)}
      toggle={(toggleRef) => (
        <MenuToggle
          ref={toggleRef}
          onClick={() => setIsThemeSelectOpen(!isThemeSelectOpen)}
          isExpanded={isThemeSelectOpen}
          icon={hasThemeSwitcher ? <Icon size="lg">{getThemeIcon(themeMode)}</Icon> : undefined}
          aria-label={
            hasThemeSwitcher
              ? `Theme selection, current: ${getThemeDisplayText(themeMode)}`
              : `Density selection, current: ${getDensityDisplayText(densityMode)}`
          }
        />
      )}
      shouldFocusToggleOnSelect
      onOpenChangeKeys={['Escape']}
      popperProps={{
        position: 'right',
        enableFlip: true,
        preventOverflow: true
      }}
    >
      {hasThemeSwitcher && (
        <>
          <SelectGroup label={ThemeVariantGroupLabel}>
            <MenuSearch>
              <MenuSearchInput>
                <ToggleGroup aria-labelledby="theme-selector-variant-title">
                  <ToggleGroupItem
                    text="Default"
                    buttonId={themeVariantModes.DEFAULT}
                    isSelected={themeVariant === themeVariantModes.DEFAULT}
                    onChange={handleThemeVariantChange}
                  />
                  <ToggleGroupItem
                    text="Project Felt"
                    buttonId={themeVariantModes.FELT}
                    isSelected={themeVariant === themeVariantModes.FELT}
                    onChange={handleThemeVariantChange}
                  />
                </ToggleGroup>
              </MenuSearchInput>
            </MenuSearch>
          </SelectGroup>
          <Divider />
          <SelectGroup label={ColorSchemeGroupLabel}>
            <MenuSearch>
              <MenuSearchInput>
                <ToggleGroup aria-labelledby="theme-selector-color-scheme-title">
                  <ToggleGroupItem
                    text="System"
                    buttonId={colorModes.SYSTEM}
                    isSelected={themeMode === colorModes.SYSTEM}
                    onChange={handleThemeChange}
                  />
                  <ToggleGroupItem
                    text="Light"
                    buttonId={colorModes.LIGHT}
                    isSelected={themeMode === colorModes.LIGHT}
                    onChange={handleThemeChange}
                  />
                  <ToggleGroupItem
                    text="Dark"
                    buttonId={colorModes.DARK}
                    isSelected={themeMode === colorModes.DARK}
                    onChange={handleThemeChange}
                  />
                </ToggleGroup>
              </MenuSearchInput>
            </MenuSearch>
          </SelectGroup>
          <Divider />
          <SelectGroup label={ContrastModeGroupLabel}>
            <MenuSearch>
              <MenuSearchInput>
                <ToggleGroup aria-labelledby="theme-selector-contrast-title">
                  <ToggleGroupItem
                    text="System"
                    buttonId={contrastModes.SYSTEM}
                    isSelected={contrastMode === contrastModes.SYSTEM}
                    onChange={handleContrastModeChange}
                  />
                  <ToggleGroupItem
                    text="Default"
                    buttonId={contrastModes.DEFAULT}
                    isSelected={contrastMode === contrastModes.DEFAULT}
                    onChange={handleContrastModeChange}
                  />
                  <ToggleGroupItem
                    text="High contrast"
                    buttonId={contrastModes.HIGH_CONTRAST}
                    isSelected={contrastMode === contrastModes.HIGH_CONTRAST}
                    onChange={handleContrastModeChange}
                  />
                  <ToggleGroupItem
                    text="Glass"
                    buttonId={contrastModes.GLASS}
                    isSelected={contrastMode === contrastModes.GLASS}
                    onChange={handleContrastModeChange}
                  />
                </ToggleGroup>
              </MenuSearchInput>
            </MenuSearch>
          </SelectGroup>
          {hasDensitySwitcher && <Divider />}
        </>
      )}
      {hasDensitySwitcher && (
        <SelectGroup label={DensityGroupLabel}>
          <MenuSearch>
            <MenuSearchInput>
              <ToggleGroup aria-labelledby="theme-selector-density-title">
                <ToggleGroupItem
                  text="Default"
                  buttonId={densityModes.DEFAULT}
                  isSelected={densityMode === densityModes.DEFAULT}
                  onChange={handleDensityModeChange}
                />
                <ToggleGroupItem
                  text="Compact"
                  buttonId={densityModes.COMPACT}
                  isSelected={densityMode === densityModes.COMPACT}
                  onChange={handleDensityModeChange}
                />
                <ToggleGroupItem
                  text="Spacious"
                  buttonId={densityModes.SPACIOUS}
                  isSelected={densityMode === densityModes.SPACIOUS}
                  onChange={handleDensityModeChange}
                />
              </ToggleGroup>
            </MenuSearchInput>
          </MenuSearch>
        </SelectGroup>
      )}
    </Select>
  );
};
