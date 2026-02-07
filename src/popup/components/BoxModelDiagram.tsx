import type { BoxModelProperties } from '../../shared/types'

interface BoxModelDiagramProps {
    boxModel: BoxModelProperties
    width: number
    height: number
}

function formatPx(val: string): string {
    return val.replace('px', '').replace('0', '0')
}

export function BoxModelDiagram({ boxModel, width, height }: BoxModelDiagramProps) {
    return (
        <div className="box-model">
            <div className="box-model-label">margin</div>
            <div className="box-margin">
                <span className="box-val box-val-top">{formatPx(boxModel.marginTop)}</span>
                <span className="box-val box-val-right">{formatPx(boxModel.marginRight)}</span>
                <span className="box-val box-val-bottom">{formatPx(boxModel.marginBottom)}</span>
                <span className="box-val box-val-left">{formatPx(boxModel.marginLeft)}</span>

                <div className="box-border-label">border</div>
                <div className="box-border">

                    <div className="box-padding-label">padding</div>
                    <div className="box-padding">
                        <span className="box-val box-val-top">{formatPx(boxModel.paddingTop)}</span>
                        <span className="box-val box-val-right">{formatPx(boxModel.paddingRight)}</span>
                        <span className="box-val box-val-bottom">{formatPx(boxModel.paddingBottom)}</span>
                        <span className="box-val box-val-left">{formatPx(boxModel.paddingLeft)}</span>

                        <div className="box-content">
                            {width} × {height}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
