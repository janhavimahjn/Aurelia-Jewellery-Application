
package com.jewelstore.service;

import com.jewelstore.entity.Order;
import com.jewelstore.entity.OrderItem;
import com.jewelstore.repository.OrderRepository;

import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.apache.pdfbox.pdmodel.PDPageContentStream;
import org.apache.pdfbox.pdmodel.common.PDRectangle;
import org.apache.pdfbox.pdmodel.font.PDType1Font;
import org.apache.pdfbox.pdmodel.font.Standard14Fonts;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.awt.Color;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

@Service
public class ReceiptService {

        private static final float PAGE_WIDTH = PDRectangle.A4.getWidth();

        private static final float PAGE_HEIGHT = PDRectangle.A4.getHeight();

        private static final float MARGIN = 46;

        private static final float CONTENT_WIDTH = PAGE_WIDTH - 2 * MARGIN;

        private static final Color DARK = new Color(48, 43, 36);

        private static final Color GOLD = new Color(177, 138, 80);

        private static final Color CREAM = new Color(246, 241, 233);

        private static final Color MUTED = new Color(119, 115, 108);

        private static final Color BORDER = new Color(233, 228, 220);

        private static final Color GREEN = new Color(40, 117, 75);

        private static final Color AMBER = new Color(160, 105, 25);

        private static final Color RED = new Color(170, 55, 55);

        private static final Color WHITE = Color.WHITE;

        private final OrderRepository orderRepository;

        private final PDType1Font regular = new PDType1Font(
                        Standard14Fonts.FontName.HELVETICA);

        private final PDType1Font bold = new PDType1Font(
                        Standard14Fonts.FontName.HELVETICA_BOLD);

        public ReceiptService(OrderRepository orderRepository) {
                this.orderRepository = orderRepository;
        }

        // =========================================================
        // GENERATE RECEIPT
        // =========================================================

        @Transactional(readOnly = true)
        public byte[] generateReceipt(Long orderId, String email)
                        throws IOException {

                Order order = orderRepository.findWithItemsById(orderId)
                                .orElseThrow(() -> new ResponseStatusException(
                                                HttpStatus.NOT_FOUND,
                                                "Order not found."));

                // Only the customer who owns the order can view it.
                if (email == null ||
                                order.getEmail() == null ||
                                !order.getEmail().equalsIgnoreCase(email)) {

                        throw new ResponseStatusException(
                                        HttpStatus.NOT_FOUND,
                                        "Order not found.");
                }

                boolean cod = isCod(order);
                boolean paid = isPaid(order);

                // COD: Receipt available even when payment is pending.
                // Razorpay: Receipt available only after verified payment.
                if (!cod &&
                                (!paid || order.getRazorpayPaymentId() == null)) {

                        throw new ResponseStatusException(
                                        HttpStatus.CONFLICT,
                                        "Receipt is available only after verified payment.");
                }

                try (
                                PDDocument document = new PDDocument();
                                ByteArrayOutputStream output = new ByteArrayOutputStream()) {

                        PDPage page = new PDPage(PDRectangle.A4);
                        document.addPage(page);

                        try (PDPageContentStream stream = new PDPageContentStream(document, page)) {

                                float y = drawHeader(stream, order);

                                y = drawReceiptSummary(stream, order, y);

                                y = drawCustomerDetails(stream, order, y);

                                drawProducts(document, stream, order, y);
                        }

                        document.save(output);

                        return output.toByteArray();
                }
        }

        // =========================================================
        // PAYMENT HELPERS
        // =========================================================

        private boolean isCod(Order order) {
                return "COD".equalsIgnoreCase(
                                order.getPaymentMethod());
        }

        private boolean isPaid(Order order) {
                return "PAID".equalsIgnoreCase(
                                order.getPaymentStatus());
        }

        private boolean isCancelled(Order order) {
                return "CANCELLED".equalsIgnoreCase(
                                order.getStatus());
        }

        private String paymentLabel(Order order) {

                if (isCancelled(order)) {
                        return "ORDER CANCELLED";
                }

                if (isPaid(order)) {
                        return "PAID";
                }

                return "PAYMENT PENDING";
        }

        private Color paymentColor(Order order) {

                if (isCancelled(order)) {
                        return RED;
                }

                return isPaid(order) ? GREEN : AMBER;
        }

        private String paymentMethodLabel(Order order) {

                if (isCod(order)) {
                        return "Cash on Delivery";
                }

                return "Razorpay";
        }

        // =========================================================
        // HEADER
        // =========================================================

        private float drawHeader(
                        PDPageContentStream stream,
                        Order order) throws IOException {

                fillRect(
                                stream,
                                0,
                                PAGE_HEIGHT - 140,
                                PAGE_WIDTH,
                                140,
                                DARK);

                fillRect(
                                stream,
                                MARGIN,
                                PAGE_HEIGHT - 42,
                                42,
                                3,
                                GOLD);

                text(
                                stream,
                                bold,
                                27,
                                MARGIN,
                                PAGE_HEIGHT - 77,
                                "aurelia",
                                WHITE);

                text(
                                stream,
                                bold,
                                28,
                                MARGIN + 90,
                                PAGE_HEIGHT - 77,
                                ".",
                                GOLD);

                text(
                                stream,
                                regular,
                                10,
                                MARGIN,
                                PAGE_HEIGHT - 99,
                                "TIMELESS JEWELLERY, THOUGHTFULLY CRAFTED",
                                new Color(218, 205, 184));

                rightText(
                                stream,
                                bold,
                                13,
                                PAGE_WIDTH - MARGIN,
                                PAGE_HEIGHT - 67,
                                isPaid(order)
                                                ? "PAYMENT RECEIPT"
                                                : "ORDER RECEIPT",
                                WHITE);

                rightText(
                                stream,
                                regular,
                                10,
                                PAGE_WIDTH - MARGIN,
                                PAGE_HEIGHT - 89,
                                "AUR-" + order.getId(),
                                new Color(218, 205, 184));

                return PAGE_HEIGHT - 174;
        }

        // =========================================================
        // RECEIPT SUMMARY
        // =========================================================

        private float drawReceiptSummary(
                        PDPageContentStream stream,
                        Order order,
                        float y) throws IOException {

                fillRect(
                                stream,
                                MARGIN,
                                y - 68,
                                CONTENT_WIDTH,
                                68,
                                CREAM);

                text(
                                stream,
                                regular,
                                9,
                                MARGIN + 16,
                                y - 21,
                                "RECEIPT NUMBER",
                                MUTED);

                text(
                                stream,
                                bold,
                                12,
                                MARGIN + 16,
                                y - 43,
                                "AUR-" + order.getId(),
                                DARK);

                text(
                                stream,
                                regular,
                                9,
                                MARGIN + 190,
                                y - 21,
                                "ORDER DATE",
                                MUTED);

                String date = order.getOrderDate() == null
                                ? "-"
                                : order.getOrderDate().format(
                                                DateTimeFormatter.ofPattern(
                                                                "dd MMM yyyy",
                                                                Locale.ENGLISH));

                text(
                                stream,
                                bold,
                                11,
                                MARGIN + 190,
                                y - 43,
                                date,
                                DARK);

                rightText(
                                stream,
                                bold,
                                10,
                                PAGE_WIDTH - MARGIN - 16,
                                y - 42,
                                paymentLabel(order),
                                paymentColor(order));

                return y - 98;
        }

        // =========================================================
        // CUSTOMER DETAILS
        // =========================================================

        private float drawCustomerDetails(
                        PDPageContentStream stream,
                        Order order,
                        float y) throws IOException {

                text(
                                stream,
                                bold,
                                11,
                                MARGIN,
                                y,
                                "BILLED TO",
                                GOLD);

                text(
                                stream,
                                bold,
                                11,
                                MARGIN + 265,
                                y,
                                "ORDER & PAYMENT",
                                GOLD);

                y -= 25;

                float leftX = MARGIN;
                float rightX = MARGIN + 265;

                text(
                                stream,
                                bold,
                                12,
                                leftX,
                                y,
                                safe(order.getCustomerName()),
                                DARK);

                text(
                                stream,
                                regular,
                                10,
                                leftX,
                                y - 20,
                                safe(order.getEmail()),
                                MUTED);

                text(
                                stream,
                                regular,
                                10,
                                leftX,
                                y - 39,
                                "Phone: " + safe(order.getPhone()),
                                MUTED);

                String address = safe(order.getAddress()) + ", " +
                                safe(order.getCity()) + ", " +
                                safe(order.getState()) + " - " +
                                safe(order.getPincode());

                List<String> addressLines = wrap(address, regular, 9, 235);

                float addressY = y - 58;

                for (String addressLine : addressLines) {

                        text(
                                        stream,
                                        regular,
                                        9,
                                        leftX,
                                        addressY,
                                        addressLine,
                                        MUTED);

                        addressY -= 15;
                }

                float rightY = y;

                text(
                                stream,
                                regular,
                                10,
                                rightX,
                                rightY,
                                "Order #" + order.getId(),
                                DARK);

                text(
                                stream,
                                regular,
                                10,
                                rightX,
                                rightY - 20,
                                "Payment: " + paymentMethodLabel(order),
                                MUTED);

                text(
                                stream,
                                regular,
                                10,
                                rightX,
                                rightY - 40,
                                "Status: " + paymentLabel(order),
                                paymentColor(order));

                text(
                                stream,
                                regular,
                                10,
                                rightX,
                                rightY - 60,
                                "Order: " + safe(order.getStatus()),
                                MUTED);

                // Razorpay payment ID only for Razorpay orders.
                if (!isCod(order) &&
                                order.getRazorpayPaymentId() != null) {

                        text(
                                        stream,
                                        regular,
                                        9,
                                        rightX,
                                        rightY - 80,
                                        "Payment ID:",
                                        MUTED);

                        List<String> paymentIdLines = wrap(
                                        order.getRazorpayPaymentId(),
                                        regular,
                                        9,
                                        235);

                        float paymentIdY = rightY - 95;

                        for (String line : paymentIdLines) {

                                text(
                                                stream,
                                                regular,
                                                9,
                                                rightX,
                                                paymentIdY,
                                                line,
                                                DARK);

                                paymentIdY -= 15;
                        }

                        rightY = paymentIdY;

                } else {

                        rightY -= 95;
                }

                return Math.min(
                                addressY - 30,
                                rightY - 20);
        }

        // =========================================================
        // PRODUCTS + TOTAL + FOOTER
        // =========================================================

        private float drawProducts(
                        PDDocument document,
                        PDPageContentStream initialStream,
                        Order order,
                        float y) throws IOException {

                PDPageContentStream stream = initialStream;
                boolean ownsStream = false;

                try {

                        y = drawTableHeader(stream, y);

                        List<OrderItem> items = order.getItems() == null
                                        ? List.of()
                                        : order.getItems();

                        for (OrderItem item : items) {

                                String name = item.getProduct() != null
                                                ? safe(item.getProduct().getName())
                                                : "Product";

                                int quantity = item.getQuantity() == null
                                                ? 0
                                                : item.getQuantity();

                                BigDecimal unitPrice = item.getPrice() == null
                                                ? BigDecimal.ZERO
                                                : item.getPrice();

                                BigDecimal amount = unitPrice.multiply(
                                                BigDecimal.valueOf(quantity));

                                List<String> nameLines = wrap(name, regular, 10, 210);

                                float rowHeight = Math.max(
                                                49,
                                                22 + nameLines.size() * 15);

                                if (y - rowHeight < 170) {

                                        if (ownsStream) {
                                                stream.close();
                                        }

                                        PDPage newPage = new PDPage(PDRectangle.A4);

                                        document.addPage(newPage);

                                        stream = new PDPageContentStream(
                                                        document,
                                                        newPage);

                                        ownsStream = true;

                                        y = drawContinuationHeader(stream);

                                        y = drawTableHeader(stream, y);
                                }

                                float top = y;

                                for (int index = 0; index < nameLines.size(); index++) {

                                        text(
                                                        stream,
                                                        index == 0 ? bold : regular,
                                                        10,
                                                        MARGIN + 14,
                                                        top - 23 - index * 15,
                                                        nameLines.get(index),
                                                        DARK);
                                }

                                text(
                                                stream,
                                                regular,
                                                10,
                                                MARGIN + 257,
                                                top - 24,
                                                String.valueOf(quantity),
                                                DARK);

                                rightText(
                                                stream,
                                                regular,
                                                10,
                                                MARGIN + 377,
                                                top - 24,
                                                money(unitPrice),
                                                MUTED);

                                rightText(
                                                stream,
                                                bold,
                                                10,
                                                PAGE_WIDTH - MARGIN - 12,
                                                top - 24,
                                                money(amount),
                                                DARK);

                                line(
                                                stream,
                                                MARGIN,
                                                top - rowHeight,
                                                PAGE_WIDTH - MARGIN,
                                                top - rowHeight,
                                                BORDER);

                                y -= rowHeight;
                        }

                        // New page if total section does not fit.
                        if (y < 205) {

                                if (ownsStream) {
                                        stream.close();
                                }

                                PDPage newPage = new PDPage(PDRectangle.A4);

                                document.addPage(newPage);

                                stream = new PDPageContentStream(
                                                document,
                                                newPage);

                                ownsStream = true;

                                y = drawContinuationHeader(stream);
                        }

                        y -= 22;

                        fillRect(
                                        stream,
                                        MARGIN,
                                        y - 65,
                                        CONTENT_WIDTH,
                                        65,
                                        CREAM);

                        text(
                                        stream,
                                        bold,
                                        12,
                                        MARGIN + 18,
                                        y - 39,
                                        isPaid(order)
                                                        ? "TOTAL PAID"
                                                        : "ORDER TOTAL",
                                        DARK);

                        rightText(
                                        stream,
                                        bold,
                                        19,
                                        PAGE_WIDTH - MARGIN - 18,
                                        y - 42,
                                        money(order.getTotalAmount()),
                                        DARK);

                        y -= 91;

                        String paymentNote;

                        if (isCancelled(order)) {

                                paymentNote = "Order cancelled. This is not proof of payment.";

                        } else if (isCod(order) && !isPaid(order)) {

                                paymentNote = "Cash on Delivery - Payment pending.";

                        } else if (isPaid(order)) {

                                paymentNote = "Payment received.";

                        } else {

                                paymentNote = "Payment pending.";
                        }

                        text(
                                        stream,
                                        regular,
                                        9,
                                        MARGIN + 10,
                                        y,
                                        paymentNote,
                                        paymentColor(order));

                        y -= 30;

                        line(
                                        stream,
                                        MARGIN,
                                        y,
                                        PAGE_WIDTH - MARGIN,
                                        y,
                                        BORDER);

                        y -= 28;

                        centeredText(
                                        stream,
                                        bold,
                                        12,
                                        PAGE_WIDTH / 2,
                                        y,
                                        "Thank you for choosing Aurelia.",
                                        DARK);

                        centeredText(
                                        stream,
                                        regular,
                                        10,
                                        PAGE_WIDTH / 2,
                                        y - 21,
                                        "A little sparkle, made just for you.",
                                        MUTED);

                        centeredText(
                                        stream,
                                        regular,
                                        8,
                                        PAGE_WIDTH / 2,
                                        35,
                                        isPaid(order)
                                                        ? "Payment receipt - not a tax invoice."
                                                        : "Order receipt - not proof of payment.",
                                        MUTED);

                        return y;

                } finally {

                        if (ownsStream) {
                                stream.close();
                        }
                }
        }

        // =========================================================
        // TABLE HEADER
        // =========================================================

        private float drawTableHeader(
                        PDPageContentStream stream,
                        float y) throws IOException {

                text(
                                stream,
                                bold,
                                12,
                                MARGIN,
                                y,
                                "YOUR PURCHASE",
                                DARK);

                y -= 19;

                fillRect(
                                stream,
                                MARGIN,
                                y - 36,
                                CONTENT_WIDTH,
                                36,
                                DARK);

                text(
                                stream,
                                bold,
                                9,
                                MARGIN + 14,
                                y - 23,
                                "ITEM",
                                WHITE);

                text(
                                stream,
                                bold,
                                9,
                                MARGIN + 257,
                                y - 23,
                                "QTY",
                                WHITE);

                rightText(
                                stream,
                                bold,
                                9,
                                MARGIN + 377,
                                y - 23,
                                "UNIT PRICE",
                                WHITE);

                rightText(
                                stream,
                                bold,
                                9,
                                PAGE_WIDTH - MARGIN - 12,
                                y - 23,
                                "AMOUNT",
                                WHITE);

                return y - 36;
        }

        // =========================================================
        // CONTINUATION PAGE
        // =========================================================

        private float drawContinuationHeader(
                        PDPageContentStream stream)
                        throws IOException {

                fillRect(
                                stream,
                                0,
                                PAGE_HEIGHT - 85,
                                PAGE_WIDTH,
                                85,
                                DARK);

                text(
                                stream,
                                bold,
                                19,
                                MARGIN,
                                PAGE_HEIGHT - 53,
                                "aurelia",
                                WHITE);

                rightText(
                                stream,
                                regular,
                                10,
                                PAGE_WIDTH - MARGIN,
                                PAGE_HEIGHT - 50,
                                "RECEIPT CONTINUED",
                                WHITE);

                return PAGE_HEIGHT - 118;
        }

        // =========================================================
        // PDF DRAWING HELPERS
        // =========================================================

        private void fillRect(
                        PDPageContentStream stream,
                        float x,
                        float y,
                        float width,
                        float height,
                        Color color) throws IOException {

                stream.setNonStrokingColor(color);

                stream.addRect(x, y, width, height);

                stream.fill();
        }

        private void line(
                        PDPageContentStream stream,
                        float x1,
                        float y1,
                        float x2,
                        float y2,
                        Color color) throws IOException {

                stream.setStrokingColor(color);

                stream.setLineWidth(0.7f);

                stream.moveTo(x1, y1);

                stream.lineTo(x2, y2);

                stream.stroke();
        }

        private void text(
                        PDPageContentStream stream,
                        PDType1Font font,
                        float size,
                        float x,
                        float y,
                        String value,
                        Color color) throws IOException {

                stream.setNonStrokingColor(color);

                stream.beginText();

                stream.setFont(font, size);

                stream.newLineAtOffset(x, y);

                stream.showText(safe(value));

                stream.endText();
        }

        private void rightText(
                        PDPageContentStream stream,
                        PDType1Font font,
                        float size,
                        float rightX,
                        float y,
                        String value,
                        Color color) throws IOException {

                String content = safe(value);

                float width = font.getStringWidth(content) / 1000 * size;

                text(
                                stream,
                                font,
                                size,
                                rightX - width,
                                y,
                                content,
                                color);
        }

        private void centeredText(
                        PDPageContentStream stream,
                        PDType1Font font,
                        float size,
                        float centerX,
                        float y,
                        String value,
                        Color color) throws IOException {

                String content = safe(value);

                float width = font.getStringWidth(content) / 1000 * size;

                text(
                                stream,
                                font,
                                size,
                                centerX - width / 2,
                                y,
                                content,
                                color);
        }

        // =========================================================
        // TEXT WRAPPING
        // =========================================================

        private List<String> wrap(
                        String value,
                        PDType1Font font,
                        float size,
                        float maxWidth) throws IOException {

                String content = safe(value);

                List<String> lines = new ArrayList<>();

                StringBuilder current = new StringBuilder();

                for (String word : content.split("\\s+")) {

                        String candidate = current.length() == 0
                                        ? word
                                        : current + " " + word;

                        if (font.getStringWidth(candidate)
                                        / 1000 * size <= maxWidth) {

                                current = new StringBuilder(candidate);

                        } else {

                                if (current.length() > 0) {
                                        lines.add(current.toString());
                                }

                                current = new StringBuilder();

                                for (char c : word.toCharArray()) {

                                        String next = current.toString() + c;

                                        if (font.getStringWidth(next)
                                                        / 1000 * size > maxWidth
                                                        && current.length() > 0) {

                                                lines.add(current.toString());

                                                current = new StringBuilder();
                                        }

                                        current.append(c);
                                }
                        }
                }

                if (current.length() > 0) {
                        lines.add(current.toString());
                }

                if (lines.isEmpty()) {
                        lines.add("-");
                }

                return lines;
        }

        // =========================================================
        // FORMATTING HELPERS
        // =========================================================

        private String money(BigDecimal amount) {

                BigDecimal value = amount == null
                                ? BigDecimal.ZERO
                                : amount;

                return "INR " + value.setScale(
                                2,
                                RoundingMode.HALF_UP).toPlainString();
        }

        private String safe(String value) {

                if (value == null || value.isBlank()) {
                        return "-";
                }

                // Standard PDF fonts cannot render every Unicode character.
                return value.replaceAll(
                                "[^\\x20-\\x7E]",
                                "?");
        }
}
