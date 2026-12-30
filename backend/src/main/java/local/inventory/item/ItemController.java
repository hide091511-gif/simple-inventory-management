package local.inventory.item;
import java.net.URI;
import java.util.List;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
@RestController
@RequestMapping("/api/items")
public class ItemController {
    private final ItemService service;
    public ItemController(ItemService service){this.service=service;}
    @GetMapping public List<ItemResponse> list(@RequestParam(name="name",defaultValue="") String name,@RequestParam(name="category",defaultValue="") String category){return service.list(name,category);}
    @GetMapping("/{id}") public ItemResponse get(@PathVariable("id") long id){return service.get(id);}
    @PostMapping public ResponseEntity<ItemResponse> create(@Valid @RequestBody ItemRequest body){
        ItemResponse item=service.create(body);
        return ResponseEntity.created(URI.create("/api/items/"+item.id())).body(item);
    }
    @PutMapping("/{id}") public ItemResponse update(@PathVariable("id") long id,@Valid @RequestBody ItemRequest body){return service.update(id,body);}
    @DeleteMapping("/{id}") public ResponseEntity<Void> delete(@PathVariable("id") long id){service.delete(id);return ResponseEntity.noContent().build();}
}
