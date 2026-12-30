package local.inventory.item;
import java.math.BigDecimal;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;
class ItemRequestTest {
    ItemRequest request(String n){return new ItemRequest("PC","機器",new BigDecimal(n),"棚",null);}
    @Test void quantityBounds(){assertEquals(0,request("0").validatedQuantity());assertEquals(4294967295L,request("4294967295").validatedQuantity());}
    @Test void invalidQuantity(){for(String n:new String[]{"-1","0.5","4294967296","999999999999999999999999999"})assertThrows(IllegalArgumentException.class,()->request(n).validatedQuantity());}
}
