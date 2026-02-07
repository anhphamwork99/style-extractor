// Message types for extension communication
export type MessageAction =
    | 'TOGGLE_INSPECT'
    | 'GET_PAGE_DATA'
    | 'INSPECT_ELEMENT'
    | 'EXTRACT_COLORS'
    | 'EXTRACT_TYPOGRAPHY'
    | 'LOCATE_TYPOGRAPHY'
    | 'EXTRACT_ASSETS'
    | 'ELEMENT_SELECTED'

export interface ExtensionMessage {
    action: MessageAction
    data?: unknown
}

export interface ExtensionResponse<T = unknown> {
    success: boolean
    data?: T
    error?: string
}

// CSS Property sections for the properties panel
export interface LayoutProperties {
    display: string
    position: string
    top: string
    right: string
    bottom: string
    left: string
    width: string
    height: string
    minWidth: string
    maxWidth: string
    minHeight: string
    maxHeight: string
    overflow: string
    overflowX: string
    overflowY: string
    float: string
    clear: string
    zIndex: string
    // Flexbox
    flexDirection: string
    flexWrap: string
    justifyContent: string
    alignItems: string
    alignSelf: string
    flex: string
    gap: string
    // Grid
    gridTemplateColumns: string
    gridTemplateRows: string
}

export interface BoxModelProperties {
    marginTop: string
    marginRight: string
    marginBottom: string
    marginLeft: string
    paddingTop: string
    paddingRight: string
    paddingBottom: string
    paddingLeft: string
    boxSizing: string
}

export interface TypographyProperties {
    fontFamily: string
    fontSize: string
    fontWeight: string
    fontStyle: string
    lineHeight: string
    letterSpacing: string
    textAlign: string
    textDecoration: string
    textTransform: string
    color: string
    wordSpacing: string
    whiteSpace: string
}

export interface BackgroundProperties {
    backgroundColor: string
    backgroundImage: string
    backgroundSize: string
    backgroundPosition: string
    backgroundRepeat: string
    backgroundClip: string
}

export interface BorderProperties {
    borderTopWidth: string
    borderRightWidth: string
    borderBottomWidth: string
    borderLeftWidth: string
    borderTopStyle: string
    borderRightStyle: string
    borderBottomStyle: string
    borderLeftStyle: string
    borderTopColor: string
    borderRightColor: string
    borderBottomColor: string
    borderLeftColor: string
    borderTopLeftRadius: string
    borderTopRightRadius: string
    borderBottomRightRadius: string
    borderBottomLeftRadius: string
    outline: string
    outlineOffset: string
}

export interface EffectsProperties {
    opacity: string
    boxShadow: string
    textShadow: string
    transform: string
    transformOrigin: string
    transition: string
    filter: string
    backdropFilter: string
    mixBlendMode: string
    cursor: string
    pointerEvents: string
    visibility: string
}

export interface CSSVariable {
    name: string
    value: string
    resolved: string  // the computed value
}

// Element inspection types — expanded for Phase 3
export interface InspectedElement {
    tagName: string
    id: string | null
    className: string | null
    dimensions: {
        width: number
        height: number
        top: number
        left: number
    }
    // Phase 3: Organized property sections
    layout: LayoutProperties
    boxModel: BoxModelProperties
    typography: TypographyProperties
    background: BackgroundProperties
    border: BorderProperties
    effects: EffectsProperties
    cssVariables: CSSVariable[]
    // Keep for backward compat until popup is updated
    computedStyles: {
        fontFamily: string
        fontSize: string
        fontWeight: string
        color: string
        backgroundColor: string
        display: string
        position: string
    }
}

// Page data types
export interface PageData {
    url: string
    title: string
    colorCount?: number
    fontCount?: number
    assetCount?: number
}

// ═══════════════════════════════════════
// Color Palette Types (Phase 4)
// ═══════════════════════════════════════

export type ColorUsageType = 'typography' | 'background' | 'border'

export interface ExtractedColor {
    /** Original value from getComputedStyle */
    raw: string
    /** Normalized hex value (#RRGGBB or #RRGGBBAA) */
    hex: string
    /** RGB representation */
    rgb: { r: number; g: number; b: number; a: number }
    /** HSL representation */
    hsl: { h: number; s: number; l: number; a: number }
    /** Usage types where this color appears */
    usageTypes: ColorUsageType[]
    /** Number of elements using this color */
    count: number
    /** Is this color transparent/none */
    isTransparent: boolean
}

export interface ColorGroup {
    type: ColorUsageType
    label: string
    colors: ExtractedColor[]
}

export interface ColorPaletteData {
    /** All unique colors found */
    colors: ExtractedColor[]
    /** Colors grouped by usage type */
    groups: ColorGroup[]
    /** Total elements scanned */
    totalElements: number
}

// ═══════════════════════════════════════
// Typography Discovery Types (Phase 5)
// ═══════════════════════════════════════

export interface ExtractedTypography {
    /** Cleaned font-family — first family only, quotes stripped */
    fontFamily: string
    /** Full font-family stack as declared */
    fontFamilyFull: string
    /** Font size (e.g., "16px") */
    fontSize: string
    /** Font weight (e.g., "400", "700") */
    fontWeight: string
    /** Line height (e.g., "24px", "normal") */
    lineHeight: string
    /** Letter spacing (e.g., "0px", "normal") */
    letterSpacing: string
    /** Text color as hex */
    colorHex: string
    /** Text color as raw computed value */
    colorRaw: string
    /** Sample text from first matching element (max 80 chars) */
    sample: string
    /** Number of elements using this exact style combination */
    count: number
    /** Deduplication key: fontFamily|fontSize|fontWeight */
    key: string
}

export interface FontGroup {
    /** Cleaned font-family name */
    fontFamily: string
    /** All typography styles using this font family */
    styles: ExtractedTypography[]
    /** Total element count across all styles in this group */
    totalCount: number
}

export interface TypographyData {
    /** All unique typography styles found */
    styles: ExtractedTypography[]
    /** Styles grouped by font-family */
    groups: FontGroup[]
    /** Total text elements scanned */
    totalElements: number
}

export interface LocateTypographyRequest {
    /** The deduplication key of the typography style to locate */
    key: string
}

// ═══════════════════════════════════════
// Asset Extraction Types (Phase 6)
// ═══════════════════════════════════════

export type AssetType = 'image' | 'svg' | 'background'

export interface ExtractedAsset {
    /** Asset type category */
    type: AssetType
    /** URL for images/backgrounds, data URI for inline SVGs */
    url: string
    /** Derived filename for download */
    fileName: string
    /** Natural/rendered width in pixels */
    width: number
    /** Natural/rendered height in pixels */
    height: number
    /** Source tag name (img, svg, div, etc.) */
    element: string
    /** MIME type if detectable (image/png, image/svg+xml, etc.) */
    mimeType: string
}

export interface AssetData {
    /** All extracted assets */
    assets: ExtractedAsset[]
    /** Count breakdown by type */
    counts: {
        images: number
        svgs: number
        backgrounds: number
    }
    /** Total elements scanned */
    totalScanned: number
}
