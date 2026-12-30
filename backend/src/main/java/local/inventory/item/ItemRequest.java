package local.inventory.item;
import java.math.BigDecimal;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
public record ItemRequest(
    @NotBlank @Size(max=100) String name,
    @NotBlank @Size(max=50) String category,
    @NotNull BigDecimal quantity,
    @NotBlank @Size(max=100) String location,
    @Size(max=500) String memo
) {
    public long validatedQuantity() {
        try {
            long n=quantity.longValueExact();
            if(n < 0 || n > 4294967295L) throw new IllegalArgumentException("数量は0〜4294967295の整数です。");
            return n;
        } catch(ArithmeticException | NullPointerException e) {
            throw new IllegalArgumentException("数量は0〜4294967295の整数です。");
        }
    }
}
