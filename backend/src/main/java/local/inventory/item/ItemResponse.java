package local.inventory.item;
import com.fasterxml.jackson.annotation.JsonProperty;
public record ItemResponse(@JsonProperty("item_id") long id, String name,String category,long quantity,String location,String memo) {
    public static ItemResponse from(Item i) {
        return new ItemResponse(i.id(),i.name(),i.category(),i.quantity(),i.location(),i.memo());
    }
}
