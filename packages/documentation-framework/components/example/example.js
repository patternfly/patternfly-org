import React, { useContext, useEffect } from 'react';
import { useLocation } from '@reach/router';
import {
  Button,
  CodeBlock,
  Flex,
  CodeBlockCode,
  debounce,
  Label,
  Switch,
  Tooltip,
  Stack
} from '@patternfly/react-core';
import * as reactCoreModule from '@patternfly/react-core';
import * as reactCoreNextModule from '@patternfly/react-core/next';
import * as reactCoreDeprecatedModule from '@patternfly/react-core/deprecated';
import * as reactTableModule from '@patternfly/react-table';
import * as reactTableDeprecatedModule from '@patternfly/react-table/deprecated';
import { css } from '@patternfly/react-styles';
import { getParameters } from 'codesandbox/lib/api/define';
import { ExampleToolbar } from './exampleToolbar.jsx';
import { AutoLinkHeader } from '../autoLinkHeader/autoLinkHeader';
import {
  slugger,
  getStaticParams,
  getReactParams,
  getExampleClassName,
  getExampleId,
  liveCodeTypes
} from '../../helpers';
import { convertToReactComponent } from '@patternfly/ast-helpers';
import missingThumbnail from './missing-thumbnail.jpg';
import { RtlContext } from '../../layouts';
import { ThemeSelector } from '../themeSelector/themeSelector';

import RhUiArrowCircleDownRightIcon from '@patternfly/react-icons/dist/esm/icons/rh-ui-arrow-circle-down-right-icon';
import RhUiArrowCircleDownLeftIcon from '@patternfly/react-icons/dist/esm/icons/rh-ui-arrow-circle-down-left-icon';
import RhUiArrowCircleUpRightIcon from '@patternfly/react-icons/dist/esm/icons/rh-ui-arrow-circle-up-right-icon';
import RhUiArrowCircleUpLeftIcon from '@patternfly/react-icons/dist/esm/icons/rh-ui-arrow-circle-up-left-icon';
import RhUiArrowCircleDownRightFillIcon from '@patternfly/react-icons/dist/esm/icons/rh-ui-arrow-circle-down-right-fill-icon';
import RhUiArrowCircleDownLeftFillIcon from '@patternfly/react-icons/dist/esm/icons/rh-ui-arrow-circle-down-left-fill-icon';
import RhUiArrowCircleUpRightFillIcon from '@patternfly/react-icons/dist/esm/icons/rh-ui-arrow-circle-up-right-fill-icon';
import RhUiArrowCircleUpLeftFillIcon from '@patternfly/react-icons/dist/esm/icons/rh-ui-arrow-circle-up-left-fill-icon';

const errorComponent = (err) => <pre>{err.toString()}</pre>;

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null, errorInfo: null };
  }

  componentDidCatch(error, errorInfo) {
    errorInfo._suppressLogging = true;
    this.setState({
      error: error,
      errorInfo: errorInfo
    });
  }

  componentDidUpdate(prevProps) {
    if (prevProps.children !== this.props.children) {
      this.setState({ error: null, errorInfo: null });
    }
  }

  render() {
    if (this.state.errorInfo) {
      return errorComponent(this.state.error);
    }
    return this.props.children;
  }
}

// Props come from mdx-ast-to-mdx-hast.js
export const Example = ({
  // The ts/js/html code for the example
  code,
  // The language of the code
  lang = '',
  // Second parameter to sourceMD for file containing this code
  // Should match tab name
  source,
  // Whether to disable the live code editor
  noLive = !liveCodeTypes.includes(lang),
  // Nearest parent h3
  title = 'Untitled',
  // Whether the example is fullscreen only and we should show a thumbnail
  isFullscreen,
  // Whether the example is open on the fullscreen page
  isFullscreenPreview,
  // The image src thumbnail for the example
  thumbnail = missingThumbnail,
  // Whether the example shows demo capability
  isDemo,
  // Whether the example is open to further evolution
  isBeta,
  // Whether the example is deprecated
  isDeprecated,
  // Slugified source + title
  id,
  // Section in frontmatter of MD file (components, demos, etc)
  section,
  // Extra constants for example (images, extra JS files, etc)
  liveContext,
  // Content that appears between h3 and code block to explain example
  children,
  // Show dark theme switcher on full page examples
  hasThemeSwitcher = process.env.hasThemeSwitcher,
  // Show density switcher on full page examples
  hasDensitySwitcher = process.env.hasDensitySwitcher,
  // Show dark theme switcher on full page examples
  hasRTLSwitcher = process.env.hasRTLSwitcher,
  // Map of relative imports matched to their npm package import path (passed to Codesandbox)
  relativeImports,
  // md file location in node_modules, used to resolve relative import paths in examples
  relPath = '',
  // absolute url to hosted file
  sourceLink = ''
}) => {
  if (isFullscreenPreview) {
    isFullscreen = false;
  }

  //append a class to the document body on fullscreen examples to indicate to screenshot/automated visual regression tools that the page has loaded
  const addPageLoadedClass = () => document.body.classList.add('page-loaded');
  useEffect(() => {
    if (!isFullscreenPreview) return;

    document.readyState === 'complete' ? addPageLoadedClass() : window.addEventListener('load', addPageLoadedClass);

    return () => window.removeEventListener('load', addPageLoadedClass);
  }, []);

  if (!lang) {
    // Inline code
    return <code className="ws-code">{code}</code>;
  } else if (noLive) {
    // Code block
    return (
      <CodeBlock>
        <CodeBlockCode>{code}</CodeBlockCode>
      </CodeBlock>
    );
  }

  const [editorCode, setEditorCode] = React.useState(code);
  const isBrowser = typeof window !== 'undefined' && window.localStorage;
  const [fullPageUtilsPosition, setFullPageUtilsPosition] = React.useState(() => {
    if (isBrowser) {
      return localStorage.getItem('fullPageUtilsPosition') || 'pf-m-bottom-left';
    }
    return 'pf-m-bottom-left';
  });
  const loc = useLocation();
  const isRTL = useContext(RtlContext);

  // Save fullPageUtilsPosition to localStorage when it changes
  useEffect(() => {
    if (isBrowser) {
      localStorage.setItem('fullPageUtilsPosition', fullPageUtilsPosition);
    }
  }, [fullPageUtilsPosition]);
  const scope = {
    ...liveContext,
    // These 2 are in the bundle anyways for the site since we dogfood
    ...reactCoreModule,
    ...reactTableModule,
    ...(source === 'react-next' ? reactCoreNextModule : {}),
    ...(source === 'react-deprecated' ? { ...reactCoreDeprecatedModule, ...reactTableDeprecatedModule } : {})
  };

  let livePreview = null;
  if (lang === 'html') {
    livePreview = (
      <div
        className={css(
          'ws-preview-html', // core uses this class name to apply styles to specific examples
          isFullscreenPreview && 'pf-v6-u-h-100'
        )}
        dangerouslySetInnerHTML={{ __html: editorCode }}
      />
    );
  } else {
    try {
      const { code: transformedCode, hasTS } = convertToReactComponent(editorCode);
      if (hasTS) {
        lang = 'ts';
      } else {
        lang = 'js';
      }

      const componentNames = Object.keys(scope);
      const componentValues = Object.values(scope);

      const getPreviewComponent = new Function('React', ...componentNames, transformedCode);
      const PreviewComponent = getPreviewComponent(React, ...componentValues);

      livePreview = (
        <ErrorBoundary>
          <PreviewComponent />
        </ErrorBoundary>
      );
    } catch (err) {
      livePreview = errorComponent(err);
    }
  }
  const previewId = getExampleId(source, section[0], id, title);
  const className = getExampleClassName(source, section[0], id);

  // Four corner position button props
  const fullPageUtilsPositionProps = {
    topLeft: {
      className: 'pf-m-top-left',
      label: 'Move to the top left corner',
      tooltipPosition: 'bottom-start',
      icon: <RhUiArrowCircleUpLeftIcon />,
      iconClicked: <RhUiArrowCircleUpLeftFillIcon />
    },
    topRight: {
      className: 'pf-m-top-right',
      label: 'Move to the top right corner',
      tooltipPosition: 'bottom-end',
      icon: <RhUiArrowCircleUpRightIcon />,
      iconClicked: <RhUiArrowCircleUpRightFillIcon />
    },
    bottomLeft: {
      className: 'pf-m-bottom-left',
      label: 'Move to the bottom left corner',
      tooltipPosition: 'top-start',
      icon: <RhUiArrowCircleDownLeftIcon />,
      iconClicked: <RhUiArrowCircleDownLeftFillIcon />
    },
    bottomRight: {
      className: 'pf-m-bottom-right',
      label: 'Move to the bottom right corner',
      tooltipPosition: 'top-end',
      icon: <RhUiArrowCircleDownRightIcon />,
      iconClicked: <RhUiArrowCircleDownRightFillIcon />
    }
  };

  if (isFullscreenPreview) {
    const activeFullPageUtilsTooltipPosition = Object.values(fullPageUtilsPositionProps).find(
      (props) => props.className === fullPageUtilsPosition
    )?.tooltipPosition;

    return (
      <div id={previewId} className={css(className, 'pf-v6-u-h-100')}>
        {livePreview}
        {(hasThemeSwitcher || hasDensitySwitcher || hasRTLSwitcher) && (
          <Flex
            direction={{ default: 'column' }}
            gap={{ default: 'gapSm' }}
            className={css('ws-full-page-utils', 'pf-v6-m-dir-ltr', fullPageUtilsPosition)}
          >
            {(hasThemeSwitcher || hasDensitySwitcher) && <ThemeSelector id="ws-example-theme-select" />}
            {hasRTLSwitcher && (
              <Switch
                id="ws-example-rtl-switch"
                label="RTL"
                defaultChecked={false}
                onChange={() => {
                  const html = document.querySelector('html');
                  const curDir = html.dir;
                  html.dir = curDir !== 'rtl' ? 'rtl' : 'ltr';
                }}
              />
            )}
            {/* Four corner position buttons */}
            {Object.entries(fullPageUtilsPositionProps).map(([key, utilsProps]) => (
              <Tooltip
                key={key}
                content={utilsProps.label}
                position={activeFullPageUtilsTooltipPosition || utilsProps.tooltipPosition}
                enableFlip={false}
                aria="none"
                aria-live="off"
              >
                <Button
                  variant="plain"
                  size="sm"
                  className={css('ws-full-page-utils-position-btn', utilsProps.className)}
                  isClicked={fullPageUtilsPosition === utilsProps.className}
                  onClick={() => setFullPageUtilsPosition(utilsProps.className)}
                  aria-label={`${utilsProps.label}${
                    fullPageUtilsPosition === utilsProps.className ? ', selected' : ''
                  }`}
                  icon={fullPageUtilsPosition === utilsProps.className ? utilsProps.iconClicked : utilsProps.icon}
                />
              </Tooltip>
            ))}
          </Flex>
        )}
      </div>
    );
  }

  const codeBoxParams = getParameters(
    lang === 'html'
      ? getStaticParams(title, editorCode)
      : getReactParams(title, editorCode, scope, lang, relativeImports, relPath, sourceLink)
  );
  const fullscreenLink = (() => {
    const cleanPathname = loc.pathname.replace(/\/$/, '');
    const sourcePath = `/${source}`;

    // Check if the source is already at the end of the pathname to avoid duplication
    // Using endsWith instead of includes to prevent false positives (e.g., /react-console matching /react)
    if (cleanPathname.endsWith(sourcePath)) {
      return `${cleanPathname}/${slugger(title)}`;
    } else {
      return `${cleanPathname}${sourcePath}/${slugger(title)}`;
    }
  })();

  const hasMetaText = isBeta || isDemo || isDeprecated || false;
  const tooltips = (
    <React.Fragment>
      {isBeta && (
        <Tooltip content="This beta component is currently under review and is still open for further evolution.">
          <Button variant="plain" hasNoPadding>
            <Label isCompact color="blue">
              Beta
            </Label>
          </Button>
        </Tooltip>
      )}
      {isDemo && (
        <Tooltip content="Demos show how multiple components can be used in a single design.">
          <Button variant="plain" hasNoPadding>
            <Label isCompact color="purple">
              Demo
            </Label>
          </Button>
        </Tooltip>
      )}
      {isDeprecated && (
        <Tooltip content="Deprecated components are available for use but are no longer being maintained or enhanced.">
          <Button variant="plain" hasNoPadding>
            <Label isCompact color="grey">
              Deprecated
            </Label>
          </Button>
        </Tooltip>
      )}
    </React.Fragment>
  );
  const metaText = hasMetaText && tooltips;

  const thumbnailDimensions = {
    width: '800',
    height: '450'
  };

  return (
    <Stack hasGutter>
      <Stack hasGutter>
        <AutoLinkHeader metaText={metaText} headingLevel="h3" className="ws-example-heading">
          {title}
        </AutoLinkHeader>
        {children}
      </Stack>
      <Stack hasGutter>
        {isFullscreen ? (
          <div>
            <a
              className="ws-preview__thumbnail-link"
              href={fullscreenLink}
              target="_blank"
              aria-label={`Open fullscreen ${title} example`}
            >
              <img
                src={thumbnail}
                width={thumbnailDimensions.width}
                height={thumbnailDimensions.height}
                alt={`${title} screenshot`}
              />
            </a>
          </div>
        ) : (
          <div id={previewId} className={css(className, isRTL && 'pf-v6-m-dir-rtl')}>
            {livePreview}
          </div>
        )}
      </Stack>
      <Stack hasGutter>
        <ExampleToolbar
          lang={lang}
          isFullscreen={isFullscreen}
          fullscreenLink={fullscreenLink}
          originalCode={code}
          code={editorCode}
          setCode={debounce(setEditorCode, 300)}
          codeBoxParams={codeBoxParams}
          exampleTitle={title}
        />
      </Stack>
    </Stack>
  );
};
