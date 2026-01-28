import cv2
import numpy as np
from skimage.metrics import structural_similarity as ssim

def landcover_masks(img):
    hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV)
    water = cv2.inRange(hsv, (90, 40, 40), (140, 255, 255))
    vegetation = cv2.inRange(hsv, (35, 40, 40), (85, 255, 255))
    builtup = cv2.inRange(hsv, (0, 0, 50), (180, 50, 220))

    kernel = np.ones((5,5), np.uint8)
    water = cv2.morphologyEx(water, cv2.MORPH_CLOSE, kernel)
    vegetation = cv2.morphologyEx(vegetation, cv2.MORPH_CLOSE, kernel)
    builtup = cv2.morphologyEx(builtup, cv2.MORPH_CLOSE, kernel)

    combined = cv2.bitwise_or(water, cv2.bitwise_or(vegetation, builtup))
    land = cv2.bitwise_not(combined)
    
    return water, vegetation, builtup, land

def draw_annotations(img, mask, color, label=None):
    contours, _ = cv2.findContours(mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    img_out = img.copy()
    drawn = False
    for cnt in contours:
        area = cv2.contourArea(cnt)
        if area > 50:
            x, y, w, h = cv2.boundingRect(cnt)
            cv2.rectangle(img_out, (x, y), (x+w, y+h), color, 2)
            if label:
                cv2.putText(img_out, label, (x, y-5), cv2.FONT_HERSHEY_SIMPLEX, 0.4, color, 1)
            drawn = True
    return img_out, drawn

def create_layer_view(base_img, mask, color_bgr):
    """Creates a visualization where the mask is highlighted and the rest is dimmed."""
    # Create the color overlay
    colored_mask = np.zeros_like(base_img)
    colored_mask[:] = color_bgr
    
    # Mask out the color where the detection ISN'T
    # We want color only where mask is white (255)
    colored_overlay = cv2.bitwise_and(colored_mask, colored_mask, mask=mask)
    
    # Dim the base image
    dimmed = (base_img * 0.5).astype(np.uint8)
    
    # Where mask is 0, use dimmed base. Where mask is 255, use FULL base + color tint?
    # Actually standard overlay:
    # 1. Background = Dimmed Base
    # 2. Foreground = Bright Base where mask is
    
    # Easier: Just draw contours filled or transparent on top of dimmed
    out = dimmed.copy()
    
    # Add the color on top with transparency
    # Only where mask > 0
    roi = out[mask > 0]
    if roi.size > 0:
        # Blend: 0.7 original + 0.3 color
        # Actually let's make it vivid
        # We need a colored version of the ROI
        # simple: just set it to color? No, we want texture.
        
        # Taking the base image pixels at mask
        base_roi = base_img[mask > 0]
        
        # Color block
        color_block = np.zeros_like(base_roi)
        color_block[:] = color_bgr
        
        # Blend
        blended = cv2.addWeighted(base_roi, 0.7, color_block, 0.3, 0)
        out[mask > 0] = blended
        
        # Draw borders for visibility
        contours, _ = cv2.findContours(mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
        cv2.drawContours(out, contours, -1, color_bgr, 2)

    return out

def analyze(before, after):
    if before.shape != after.shape:
        after = cv2.resize(after, (before.shape[1], before.shape[0]))
    total_pixels = before.shape[0] * before.shape[1]

    wb, vb, built_b, lb = landcover_masks(before)
    wa, va, built_a, la = landcover_masks(after)

    # 1. Standard Changes
    mask_deforestation = cv2.bitwise_and(vb, cv2.bitwise_not(va))
    mask_afforestation = cv2.bitwise_and(cv2.bitwise_not(vb), va)
    mask_urbanization = cv2.bitwise_and(cv2.bitwise_not(built_b), built_a)
    mask_desertification = cv2.bitwise_and(mask_deforestation, la)

    # 2. Water Specifics
    # Flood: Water Gain
    mask_flood = cv2.bitwise_and(cv2.bitwise_not(wb), wa)
    # Drought: Water Loss
    mask_drought = cv2.bitwise_and(wb, cv2.bitwise_not(wa))

    # 3. New Layers
    # Fire/Burn Scars: Land that is Very Dark
    hsv_a = cv2.cvtColor(after, cv2.COLOR_BGR2HSV)
    # Low Value, Low Saturation
    mask_dark = cv2.inRange(hsv_a, (0, 0, 0), (180, 60, 60))
    # It must be on "Land" (not water) to be a burn scar
    mask_fire = cv2.bitwise_and(mask_dark, la)
    # And it wasn't dark before? (Burn scar is new)
    hsv_b = cv2.cvtColor(before, cv2.COLOR_BGR2HSV)
    mask_dark_b = cv2.inRange(hsv_b, (0, 0, 0), (180, 60, 60))
    mask_fire = cv2.bitwise_and(mask_fire, cv2.bitwise_not(mask_dark_b))

    # Construction Sites: Bright Land (High Value, Low Saturation)
    mask_bright = cv2.inRange(hsv_a, (0, 0, 180), (180, 60, 255))
    mask_construction = cv2.bitwise_and(mask_bright, la) 
    # And it wasn't bright before
    mask_bright_b = cv2.inRange(hsv_b, (0, 0, 180), (180, 60, 255))
    mask_construction = cv2.bitwise_and(mask_construction, cv2.bitwise_not(mask_bright_b))
    
    # Road Expansion (Recalculate for stats)
    mask_roads = np.zeros_like(mask_urbanization)
    contours, _ = cv2.findContours(mask_urbanization, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    for cnt in contours:
        area = cv2.contourArea(cnt)
        if area > 20: 
            x,y,w,h = cv2.boundingRect(cnt)
            aspect_ratio = float(w)/h if h>0 else 0
            if aspect_ratio > 4.0 or aspect_ratio < 0.25:
                 cv2.drawContours(mask_roads, [cnt], -1, 255, -1)

    # Stats
    def calc_rate(mask): return round(np.count_nonzero(mask) / total_pixels * 100, 2)
    stats = {
        "deforestation_rate": calc_rate(mask_deforestation),
        "afforestation_rate": calc_rate(mask_afforestation),
        "urbanization_rate": calc_rate(mask_urbanization),
        "water_change_rate": round(calc_rate(mask_flood) + calc_rate(mask_drought), 2), # Aggregated
        "flood_rate": calc_rate(mask_flood),
        "drought_rate": calc_rate(mask_drought),
        "desertification_rate": calc_rate(mask_desertification),
        "road_expansion_rate": calc_rate(mask_roads),
        "fire_scar_rate": calc_rate(mask_fire),
        "construction_rate": calc_rate(mask_construction)
    }

    # Verdict
    verdict_parts = []
    if stats["urbanization_rate"] > 0: verdict_parts.append(f"Urban growth ({stats['urbanization_rate']}%).")
    if stats["fire_scar_rate"] > 0.5: verdict_parts.append(f"CORE ALERT: Possible burn scars detected ({stats['fire_scar_rate']}%).")
    if stats["flood_rate"] > 1.0: verdict_parts.append(f"FLOOD WARNING: Water expansion ({stats['flood_rate']}%).")
    if stats["drought_rate"] > 1.0: verdict_parts.append(f"Drought conditions: Water loss ({stats['drought_rate']}%).")
    if stats["construction_rate"] > 1.0: verdict_parts.append(f"Active construction sites identified ({stats['construction_rate']}%).")
    if not verdict_parts: verdict_parts.append("Landscape status: Stable.")
    final_verdict = " ".join(verdict_parts)

    # Annotations
    annotated = after.copy()
    annotated, _ = draw_annotations(annotated, mask_fire, (0, 0, 0), "Burn")
    annotated, _ = draw_annotations(annotated, mask_construction, (0, 255, 255), "Const.")
    annotated, _ = draw_annotations(annotated, mask_flood, (255, 0, 0), "Flood")
    annotated, _ = draw_annotations(annotated, mask_drought, (0, 0, 255), "Dried") # Red? Or Brown? Let's use Dark Blue (139, 0, 0)
    annotated, _ = draw_annotations(annotated, mask_urbanization, (128, 0, 128), "Urban")
    annotated, _ = draw_annotations(annotated, mask_deforestation, (0, 0, 255), "Defor")

    # Layers for Frontend Grid (Visuals)
    # 1. Flood (Blue)
    layer_flood = create_layer_view(after, mask_flood, (255, 0, 0))
    # 2. Drought (Brown/Orange)
    layer_drought = create_layer_view(after, mask_drought, (0, 140, 255))
    # 3. Fire (Black/Grey)
    layer_fire = create_layer_view(after, mask_fire, (50, 50, 50))
    # 4. Construction (Yellow)
    layer_construction = create_layer_view(after, mask_construction, (0, 255, 255))
    # 5. Deforestation (Red)
    layer_deforest = create_layer_view(after, mask_deforestation, (0, 0, 255))
    # 6. Afforestation (Green)
    layer_afforest = create_layer_view(after, mask_afforestation, (0, 255, 0))

    # Pixel Overlay
    overlay = after.copy()
    overlay[mask_flood > 0] = (255, 0, 0)
    overlay[mask_drought > 0] = (0, 140, 255)
    overlay[mask_fire > 0] = (50, 50, 50)
    overlay[mask_construction > 0] = (0, 255, 255)
    
    gray_diff = cv2.absdiff(cv2.cvtColor(before, cv2.COLOR_BGR2GRAY), cv2.cvtColor(after, cv2.COLOR_BGR2GRAY))

    return {
        "stats": stats,
        "verdict": final_verdict,
        "annotated_result": annotated,
        "overlay_mask": overlay,
        "grayscale_diff": cv2.cvtColor(gray_diff, cv2.COLOR_GRAY2BGR),
        "layers": {
            "flood": layer_flood,
            "drought": layer_drought,
            "fire": layer_fire,
            "construction": layer_construction,
            "deforest": layer_deforest,
            "afforest": layer_afforest
        }
    }
