package local.inventory.item;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;
@Service
public class ItemService {
    private final ItemRepository repo;
    public ItemService(ItemRepository repo){this.repo=repo;}
    private static ResponseStatusException missing(){return new ResponseStatusException(HttpStatus.NOT_FOUND,"対象の備品が見つかりません。");}
    @Transactional(readOnly=true)
    public List<ItemResponse> list(String name,String category){
        if(name.length()>100||category.length()>50)throw new IllegalArgumentException("検索条件が長すぎます。");
        return repo.list(name.strip(),category.strip()).stream().map(ItemResponse::from).toList();
    }
    @Transactional(readOnly=true)
    public ItemResponse get(long id){return ItemResponse.from(repo.get(id).orElseThrow(ItemService::missing));}
    @Transactional
    public ItemResponse create(ItemRequest request){return get(repo.insert(request,request.validatedQuantity()));}
    @Transactional
    public ItemResponse update(long id,ItemRequest request){
        get(id);
        repo.update(id,request,request.validatedQuantity());
        return get(id);
    }
    @Transactional
    public void delete(long id){if(repo.delete(id)!=1)throw missing();}
}
