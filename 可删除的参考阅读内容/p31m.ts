
export class CMImagePattern  {
    constructor(config) {
        校验P1晶格基向量(config);
        校验CM图案配置(config)
        this.config = 规范化P1图案配置(config);
        this.config= 规范化CM图案配置(config)
        this.nodeImageLoaded = false;
        this.fillImageLoaded = false;
        this.patternReady = false;
        this.nodeImage = null;
        this.fillImage = null;
        this.loadImages();
    }
    async loadImages() {
        if (!this.config.nodeImage && !this.config.fillImage) {
            this.patternReady = true;
            return;
        }
        const loadPromises = [];
        if (this.config.nodeImage) {
            loadPromises.push(this.loadImage('node').catch(() => null));
        }
        if (this.config.fillImage) {
            loadPromises.push(this.loadImage('fill').catch(() => null));
        }
        await Promise.all(loadPromises);
        this.patternReady = true;
    }
    async loadImage(type) {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.crossOrigin = 'anonymous';
            img.onload = () => {
                if (type === 'node') {
                    this.nodeImage = img;
                    this.nodeImageLoaded = true;
                } else {
                    this.fillImage = img;
                    this.fillImageLoaded = true;
                }
                resolve(img);
            };
            img.onerror = (err) => {
                reject(new Error(`${type}图片加载失败`));
            };
            img.src = this.config[`${type}Image`].imageUrl;
        });
    }

  
    render(ctx, viewport) {
        if (!this.patternReady) {
            throw new Error('图案尚未准备就绪');
        }

        const { width, height } = viewport;
        const { basis1, basis2 } = this.config.lattice;

        ctx.fillStyle = this.config.render.backgroundColor;
        ctx.fillRect(0, 0, width, height);

        ctx.save();
        ctx.translate(viewport.x || width / 2, viewport.y || height / 2);

        const gridRange = 从视点和基向量对计算P1网格范围(viewport, 1, basis1, basis2)

        // 绘制棱形单元及其内部镜像
        for (let i = gridRange.minI; i <= gridRange.maxI; i++) {
            for (let j = gridRange.minJ; j <= gridRange.maxJ; j++) {
                this.drawRhombusUnit(ctx, i, j);
            }
        }

        // 绘制网格
        if (this.config.render.showGrid) {
            const lines = this.renderRhombusGrid(ctx, gridRange);
            lines&&在画布上下文批量绘制线条(ctx, lines);
        }
        // 绘制网格点
        for (let i = gridRange.minI; i <= gridRange.maxI; i++) {
            for (let j = gridRange.minJ; j <= gridRange.maxJ; j++) {
                const x = basis1.x * i + basis2.x * j;
                const y = basis1.y * i + basis2.y * j;

                ctx.save();
                ctx.translate(x, y);
                this.drawNodePattern(ctx, i, j);
                ctx.restore();
            }
        }

        ctx.restore();
    }

    drawNodePattern(ctx, i, j) {
        if (this.nodeImage && this.nodeImageLoaded) {
            // 绘制原始节点图案
            this.drawNodeImage(ctx);

            // 绘制水平镜像的节点图案
            ctx.save();
            ctx.scale(-1, 1);
            this.drawNodeImage(ctx);
            ctx.restore();
        }
    }

    drawRhombusUnit(ctx, i, j) {
        const { basis1, basis2 } = this.config.lattice;

        // 计算棱形的四个顶点
        const x = basis1.x * i + basis2.x * j;
        const y = basis1.y * i + basis2.y * j;

        // 计算棱形的四个顶点相对坐标
        const vertices = [
            { x: 0, y: 0 },  // 左下顶点
            { x: basis1.x, y: basis1.y },  // 右下顶点
            { x: basis1.x + basis2.x, y: basis1.y + basis2.y },  // 右上顶点
            { x: basis2.x, y: basis2.y }   // 左上顶点
        ];

        // 绘制第一个三角形
        ctx.save();
        ctx.translate(x, y);

        ctx.beginPath();
        ctx.moveTo(vertices[3].x, vertices[3].y);  // 左上顶点
        ctx.lineTo(vertices[1].x, vertices[1].y);  // 右下顶点
        ctx.lineTo(vertices[0].x, vertices[0].y);  // 左下顶点
        ctx.closePath();
        ctx.clip();

        // 计算第一个三角形的形心
        const centroid1X = (vertices[3].x + vertices[1].x + vertices[0].x) / 3;
        const centroid1Y = (vertices[3].y + vertices[1].y + vertices[0].y) / 3;

        // 移动到第一个三角形的形心
        ctx.translate(centroid1X, centroid1Y);
        this.drawFillPattern(ctx, i, j, false);
        ctx.restore();

        // 绘制第二个三角形（镜像部分）
        ctx.save();
        ctx.translate(x, y);

        // 创建第二个三角形的裁剪路径
        ctx.beginPath();
        ctx.moveTo(vertices[3].x, vertices[3].y);  // 左上顶点
        ctx.lineTo(vertices[1].x, vertices[1].y);  // 右下顶点
        ctx.lineTo(vertices[2].x, vertices[2].y);  // 右上顶点
        ctx.closePath();
        ctx.clip();

        // 计算第二个三角形的形心
        const centroid2X = (vertices[3].x + vertices[1].x + vertices[2].x) / 3;
        const centroid2Y = (vertices[3].y + vertices[1].y + vertices[2].y) / 3;

        // 计算对角线方向并进行镜像变换
        const diagonalX = vertices[1].x - vertices[3].x;
        const diagonalY = vertices[1].y - vertices[3].y;
        const angle = Math.atan2(diagonalY, diagonalX);

        // 移动到第二个三角形的形心并应用镜像变换
        ctx.translate(centroid2X, centroid2Y);
        ctx.rotate(angle);
        ctx.scale(1, -1);
        ctx.rotate(-angle);

        this.drawFillPattern(ctx, i, j, true);
        ctx.restore();
    }

    renderRhombusGrid(ctx, gridRange) {
        const { basis1, basis2 } = this.config.lattice;
        const gridStyle = {
            color: this.config.render.gridColor,
            width: this.config.render.gridWidth
        };
        const mirrorStyle = {
            color: '#0000ff',
            width: 2,
            dash: [5, 5]
        };
        const lines = 计算CM网格线(gridRange,this.config.lattice,gridStyle,mirrorStyle);
        return lines
    }

    drawFillPattern(ctx, i, j, isMirrored) {
        if (this.fillImage && this.fillImageLoaded) {
            // 根据是否镜像调整绘制方式
            if (isMirrored) {
                ctx.save();
                //   ctx.scale(1, -1);
            }
            drawImageWithConfig(
                ctx,
                this.fillImage,
                this.config.lattice,
                this.config.fillImage,
                this.config.lattice.clipMotif
            );
            if (isMirrored) {
                ctx.restore();
            }
        }
    }

    renderSymmetryElements(ctx) {
        super.renderSymmetryElements?.(ctx);

        const { basis1, basis2 } = this.config.lattice;

        ctx.save();

        // 绘制镜面线
        ctx.beginPath();
        ctx.strokeStyle = '#0000ff';
        ctx.setLineDash([5, 5]);
        ctx.lineWidth = 2;

        // 在每个棱形单元中绘制镜面线
        for (let i = -2; i <= 2; i++) {
            for (let j = -2; j <= 2; j++) {
                const x = basis1.x * i + basis2.x * j;
                const y = basis1.y * i + basis2.y * j;

                // 计算棱形的对角线端点
                const x2 = x + basis1.x + basis2.x;
                const y2 = y + basis1.y + basis2.y;

                // 绘制从棱形一个顶点到对角顶点的镜面线
                ctx.moveTo(x, y);
                ctx.lineTo(x2, y2);
            }
        }

        ctx.stroke();
        ctx.restore();
    }
}

function 计算CM网格线(gridRange,lattice,gridStyle,mirrorStyle){
        // 合并后的单次遍历
        const { basis1, basis2 } = lattice;
        const lines =[]
        for (let i = gridRange.minI; i <= gridRange.maxI + 1; i++) {
            for (let j = gridRange.minJ; j <= gridRange.maxJ + 1; j++) {
                const baseX = basis1.x * i + basis2.x * j;
                const baseY = basis1.y * i + basis2.y * j;

                // 横向线段（当j未超出最大范围时）
                if (j <= gridRange.maxJ) {
                    lines.push({
                        startX: baseX,
                        startY: baseY,
                        endX: baseX + basis2.x,
                        endY: baseY + basis2.y,
                        style: gridStyle
                    });
                }

                // 纵向线段（当i未超出最大范围时）
                if (i <= gridRange.maxI) {
                    lines.push({
                        startX: baseX,
                        startY: baseY,
                        endX: baseX + basis1.x,
                        endY: baseY + basis1.y,
                        style: gridStyle
                    });
                }

                // 镜像线（当在有效单元格范围内时）
                if (i <= gridRange.maxI && j <= gridRange.maxJ) {
                    lines.push({
                        startX: baseX + basis2.x,
                        startY: baseY + basis2.y,
                        endX: baseX + basis1.x,
                        endY: baseY + basis1.y,
                        style: mirrorStyle
                    });
                }
            }
        }
        return lines

}


export class P31MImagePattern extends CMImagePattern {
    constructor(config) {
        super(config);
    }

    validateConfig(config) {
        super.validateConfig(config);

        const { basis1, basis2 } = config.lattice;

        // 验证基向量长度必须相等
        const length1 = Math.sqrt(basis1.x * basis1.x + basis1.y * basis1.y);
        const length2 = Math.sqrt(basis2.x * basis2.x + basis2.y * basis2.y);

        if (Math.abs(length1 - length2) > 1e-6) {
            throw new Error('p3群的两个基向量长度必须相等');
        }

        // 验证夹角为120度
        const dotProduct = basis1.x * basis2.x + basis1.y * basis2.y;
        const angle = Math.acos(dotProduct / (length1 * length2));

        if (Math.abs(angle - (2 * Math.PI / 3)) > 1e-6) {
            throw new Error('p3群的基向量夹角必须为120度');
        }
    }


    drawNodePattern(ctx, x, y) {
        const { basis1, basis2 } = this.config.lattice;

        // 计算单元格的位置索引
        const i = Math.floor((x / basis1.x + 1000000));
        const j = Math.floor((y / basis2.y + 1000000));

        if (this.nodeImage && this.nodeImageLoaded) {
            // 绘制原始图案
            ctx.save();
            this.drawNodeImage(ctx);
            ctx.restore();

            // 绘制120度旋转的图案
            ctx.save();
            ctx.rotate(2 * Math.PI / 3);
            this.drawNodeImage(ctx);
            ctx.restore();

            // 绘制240度旋转的图案
            ctx.save();
            ctx.rotate(4 * Math.PI / 3);
            this.drawNodeImage(ctx);
            ctx.restore();
        }
    }


    renderRhombusGrid(ctx, gridRange) {
        const { basis1, basis2 } = this.config.lattice;

        // 旋转基向量90度
        const rotatedBasis1 = {
            x: -basis1.y,
            y: basis1.x
        };
        const rotatedBasis2 = {
            x: -basis2.y,
            y: basis2.x
        };

        // 计算基向量长度
        const basisLength = Math.sqrt(basis1.x * basis1.x + basis1.y * basis1.y);
        // 六边形半径应该是基向量长度的 1/√3
        const hexRadius = basisLength / Math.sqrt(3);

        // 计算六边形的顶点
        const getHexPoints = (centerX, centerY) => {
            const points = [];
            for (let i = 0; i < 6; i++) {
                const angle = i * Math.PI / 3;
                points.push({
                    x: centerX + hexRadius * Math.cos(angle),
                    y: centerY + hexRadius * Math.sin(angle)
                });
            }
            return points;
        };

        // 使用旋转后的基向量计算位置
        for (let i = gridRange.minI - 1; i <= gridRange.maxI + 1; i++) {
            for (let j = gridRange.minJ - 1; j <= gridRange.maxJ + 1; j++) {
                const centerX = i * rotatedBasis1.x + j * rotatedBasis2.x;
                const centerY = i * rotatedBasis1.y + j * rotatedBasis2.y;

                const points = getHexPoints(centerX, centerY);

                // 绘制六边形边界
                ctx.beginPath();
                ctx.moveTo(points[0].x, points[0].y);
                for (let k = 1; k < points.length; k++) {
                    ctx.lineTo(points[k].x, points[k].y);
                }
                ctx.closePath();
                ctx.stroke();

                // 绘制三条对称线
                ctx.beginPath();
                ctx.strokeStyle = '#0000ff';
                ctx.lineWidth = this.config.render.gridWidth;
                ctx.setLineDash([5, 5]);

                // 绘制六条120度间隔的对称线
                for (let k = 0; k < 6; k++) {
                    const angle = k * (2 * Math.PI / 6);
                    ctx.moveTo(centerX, centerY);
                    ctx.lineTo(
                        centerX + hexRadius * Math.cos(angle),
                        centerY + hexRadius * Math.sin(angle)
                    );
                }
                ctx.stroke();

                // 标记三重旋转中心
                ctx.fillStyle = '#ff0000';
                ctx.beginPath();
                ctx.arc(centerX, centerY, 3, 0, 2 * Math.PI);
                ctx.fill();
                // 添加六个小三角形中间的旋转中心
                // 添加六个小三角形中间的旋转中心
                for (let k = 0; k < 6; k++) {
                    // 计算当前三角形的三个顶点
                    const angle1 = k * Math.PI / 3;  // 第一个顶点角度
                    const angle2 = (k + 1) * Math.PI / 3;  // 第二个顶点角度

                    // 三个顶点坐标
                    const x1 = centerX;  // 中心点
                    const y1 = centerY;
                    const x2 = centerX + hexRadius * Math.cos(angle1);  // 第一个外顶点
                    const y2 = centerY + hexRadius * Math.sin(angle1);
                    const x3 = centerX + hexRadius * Math.cos(angle2);  // 第二个外顶点
                    const y3 = centerY + hexRadius * Math.sin(angle2);

                    // 计算形心 (三个顶点坐标的平均值)
                    const rotCenterX = (x1 + x2 + x3) / 3;
                    const rotCenterY = (y1 + y2 + y3) / 3;

                    ctx.beginPath();
                    ctx.arc(rotCenterX, rotCenterY, 2, 0, 2 * Math.PI);
                    ctx.fill();

                    // 绘制从形心到三个顶点的线段
                    ctx.beginPath();
                    ctx.setLineDash([3, 3]); // 使用更短的虚线
                    ctx.strokeStyle = '#0000ff'; // 使用蓝色

                    // 连接形心到三个顶点
                    ctx.moveTo(rotCenterX, rotCenterY);
                    ctx.lineTo(x1, y1); // 到中心点

                    ctx.moveTo(rotCenterX, rotCenterY);
                    ctx.lineTo(x2, y2); // 到第一个外顶点

                    ctx.moveTo(rotCenterX, rotCenterY);
                    ctx.lineTo(x3, y3); // 到第二个外顶点

                    ctx.stroke();
                }
            }
        }
    }
    drawRhombusUnit(ctx, i, j) {
        const { basis1, basis2 } = this.config.lattice;
        // 旋转基向量90度
        const rotatedBasis1 = {
            x: -basis1.y,
            y: basis1.x
        };
        const rotatedBasis2 = {
            x: -basis2.y,
            y: basis2.x
        };

        const centerX = i * rotatedBasis1.x + j * rotatedBasis2.x;
        const centerY = i * rotatedBasis1.y + j * rotatedBasis2.y;
        const basisLength = Math.sqrt(basis1.x * basis1.x + basis1.y * basis1.y);
        const hexRadius = basisLength / Math.sqrt(3);

        const calculateTriangleCentroid = (p1, p2, p3) => {
            return {
                x: (p1.x + p2.x + p3.x) / 3,
                y: (p1.y + p2.y + p3.y) / 3
            };
        };

        // 首先将六边形分成6个主三角形
        for (let k = 0; k < 6; k++) {
            const angle1 = k * Math.PI / 3;
            const angle2 = (k + 1) * Math.PI / 3;

            // 主三角形的三个顶点
            const center = { x: centerX, y: centerY };
            const vertex1 = {
                x: centerX + hexRadius * Math.cos(angle1),
                y: centerY + hexRadius * Math.sin(angle1)
            };
            const vertex2 = {
                x: centerX + hexRadius * Math.cos(angle2),
                y: centerY + hexRadius * Math.sin(angle2)
            };

            // 计算主三角形的形心
            const mainCentroid = calculateTriangleCentroid(center, vertex1, vertex2);

            // 将主三角形分成3个小三角形
            for (let m = 0; m < 3; m++) {
                ctx.save();

                let trianglePoints;
                // 定义小三角形的顶点
                if (m === 0) {
                    trianglePoints = [center, vertex1, mainCentroid];
                } else if (m === 1) {
                    trianglePoints = [vertex1, vertex2, mainCentroid];
                } else {
                    trianglePoints = [vertex2, center, mainCentroid];
                }

                // 裁剪小三角形区域
                ctx.beginPath();
                ctx.moveTo(trianglePoints[0].x, trianglePoints[0].y);
                ctx.lineTo(trianglePoints[1].x, trianglePoints[1].y);
                ctx.lineTo(trianglePoints[2].x, trianglePoints[2].y);
                ctx.closePath();
                ctx.clip();

                // 计算小三角形的形心
                const smallCentroid = calculateTriangleCentroid(
                    trianglePoints[0],
                    trianglePoints[1],
                    trianglePoints[2]
                );

                // 应用变换
                ctx.translate(smallCentroid.x, smallCentroid.y);

                if (k % 2 === 0) {
                    // 偶数大三角形：正常旋转
                    ctx.rotate(Math.floor(k / 2) * (2 * Math.PI / 3));  // 基本旋转
                    ctx.rotate(m * (2 * Math.PI / 3));  // 小三角形旋转
                } else {
                    // 奇数大三角形：先镜像，再反向旋转
                    ctx.rotate(Math.floor(k / 2) * (2 * Math.PI / 3));  // 基本旋转
                    ctx.scale(1, -1);  // 镜像
                    ctx.rotate(2 * Math.PI / 3);  // 额外旋转90度补偿镜像带来的方向变化

                    ctx.rotate(-m * (2 * Math.PI / 3));  // 小三角形反向旋转
                }

                this.drawFillPattern(ctx, i, j);
                ctx.restore();
            }
        }
    }
}